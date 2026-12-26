import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

from pypdf import PdfWriter

from backend.app.resume_service import (
    EmptyResumeError,
    InvalidResumeError,
    ResumeCache,
    ResumeNotFoundError,
    ResumeParseError,
    parse_resume,
    redact_contact_details,
    read_pdf,
)
from backend.app.schemas import Resume


class ResumeServiceTests(unittest.TestCase):
    def test_cache_parses_once_and_returns_independent_models(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "resume.pdf"
            path.write_bytes(b"placeholder")
            cache = ResumeCache()
            parser = Mock(return_value=Resume(name="Ayush"))

            with patch(
                "backend.app.resume_service.read_pdf",
                return_value="resume text",
            ) as pdf_reader:
                first = cache.get(path, parser)
                first.skills.append("unverified local mutation")
                second = cache.get(path, parser)

            self.assertEqual(parser.call_count, 1)
            self.assertEqual(pdf_reader.call_count, 1)
            self.assertEqual(second.skills, [])

    def test_cache_reparses_when_file_changes(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "resume.pdf"
            path.write_bytes(b"first")
            cache = ResumeCache()
            parser = Mock(return_value=Resume(name="Ayush"))

            with patch(
                "backend.app.resume_service.read_pdf",
                return_value="resume text",
            ):
                cache.get(path, parser)
                path.write_bytes(b"updated content")
                cache.get(path, parser)

            self.assertEqual(parser.call_count, 2)

    def test_missing_pdf_is_reported(self):
        cache = ResumeCache()
        parser = Mock()

        with self.assertRaises(ResumeNotFoundError):
            cache.get(Path("missing-resume.pdf"), parser)
        parser.assert_not_called()

    def test_invalid_pdf_is_reported(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "invalid.pdf"
            path.write_text("not a PDF", encoding="utf-8")

            with self.assertRaises(InvalidResumeError):
                read_pdf(path)

    def test_pdf_without_extractable_text_is_reported(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "empty.pdf"
            writer = PdfWriter()
            writer.add_blank_page(width=72, height=72)
            with path.open("wb") as pdf_file:
                writer.write(pdf_file)

            with self.assertRaises(EmptyResumeError):
                read_pdf(path)

    def test_parse_resume_validates_llm_json(self):
        client = Mock()
        client.chat.completions.create.return_value.choices = [
            SimpleNamespace(
                message=SimpleNamespace(content='{"name": "Ayush", "skills": []}')
            )
        ]

        resume = parse_resume("Verified resume text", client, "test-model")

        self.assertEqual(resume.name, "Ayush")

    def test_resume_parser_redacts_contact_details_before_provider_request(self):
        client = Mock()
        client.chat.completions.create.return_value.choices = [
            SimpleNamespace(
                message=SimpleNamespace(content='{"name": "Ayush"}')
            )
        ]
        original_text = (
            "Email: candidate@example.com | Phone: +91 98765 43210\n"
            "Education: 2023-2027"
        )

        parse_resume(original_text, client, "test-model")

        sent_text = client.chat.completions.create.call_args.kwargs[
            "messages"
        ][1]["content"]
        self.assertNotIn("candidate@example.com", sent_text)
        self.assertNotIn("98765", sent_text)
        self.assertIn("2023-2027", sent_text)
        self.assertEqual(
            redact_contact_details(original_text).count("["),
            2,
        )

    def test_parse_resume_rejects_malformed_llm_json(self):
        client = Mock()
        client.chat.completions.create.return_value.choices = [
            SimpleNamespace(message=SimpleNamespace(content="not JSON"))
        ]

        with self.assertRaises(ResumeParseError):
            parse_resume("Verified resume text", client, "test-model")


if __name__ == "__main__":
    unittest.main()
