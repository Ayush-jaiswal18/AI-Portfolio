import json
import re
from pathlib import Path
from threading import Lock
from typing import Callable

from pydantic import ValidationError
from pypdf import PdfReader
from pypdf.errors import PdfReadError

from .ai_service import create_chat_completion
from .schemas import Resume

_EMAIL_PATTERN = re.compile(
    r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"
)
_PHONE_PATTERN = re.compile(r"(?<!\w)\+?(?:\d[\s().-]*){10,15}(?!\w)")


class ResumeFileError(Exception):
    """Base error for resume files that cannot be used."""


class ResumeNotFoundError(ResumeFileError):
    pass


class InvalidResumeError(ResumeFileError):
    pass


class EmptyResumeError(ResumeFileError):
    pass


class ResumeParseError(Exception):
    pass


def redact_contact_details(text: str) -> str:
    text = _EMAIL_PATTERN.sub("[email redacted]", text)
    return _PHONE_PATTERN.sub("[phone redacted]", text)


def read_pdf(file_path: Path) -> str:
    if not file_path.is_file():
        raise ResumeNotFoundError("Resume PDF was not found.")

    try:
        reader = PdfReader(file_path, strict=True)
        if reader.is_encrypted:
            raise InvalidResumeError("Encrypted resume PDFs are not supported.")

        pages_text = []
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                pages_text.append(page_text)
    except InvalidResumeError:
        raise
    except (OSError, PdfReadError, ValueError) as error:
        raise InvalidResumeError("Resume PDF could not be read.") from error

    text = "\n".join(pages_text).strip()
    if not text:
        raise EmptyResumeError("Resume PDF contains no extractable text.")
    return text


def parse_resume(resume_text: str, client, model: str) -> Resume:
    system_prompt = f"""
    You are an expert resume parser.

    Extract information from the resume based on its meaning,
    not only based on exact section headings. Experience can also be
    listed as professional experience, work history, employment, or
    internships. Extract skills mentioned across the entire resume.

    Return ONLY valid JSON matching this schema:
    {Resume.model_json_schema()}

    Do not invent information. Use null when a value is unavailable
    and an empty list when a list has no information. Include internships
    inside experiences.
    """
    user_prompt = (
        "Parse the following resume:\n\n"
        f"{redact_contact_details(resume_text)}"
    )

    try:
        response = create_chat_completion(
            client,
            model,
            [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            {"type": "json_object"},
        )
        raw_output = response.choices[0].message.content
        if not raw_output:
            raise ResumeParseError("Resume parser returned an empty response.")
        return Resume.model_validate(json.loads(raw_output))
    except ResumeParseError:
        raise
    except (IndexError, TypeError, json.JSONDecodeError, ValidationError) as error:
        raise ResumeParseError("Resume parser returned invalid data.") from error


class ResumeCache:
    def __init__(self) -> None:
        self._signature: tuple[str, int, int] | None = None
        self._resume: Resume | None = None
        self._lock = Lock()

    def get(self, file_path: Path, parser: Callable[[str], Resume]) -> Resume:
        path = Path(file_path)
        if not path.is_file():
            raise ResumeNotFoundError("Resume PDF was not found.")

        try:
            stat = path.stat()
        except OSError as error:
            raise ResumeNotFoundError("Resume PDF could not be accessed.") from error
        signature = (str(path.resolve()), stat.st_mtime_ns, stat.st_size)

        with self._lock:
            if signature == self._signature and self._resume is not None:
                # Return a copy so a request cannot mutate the shared cached model.
                return self._resume.model_copy(deep=True)

            resume = parser(read_pdf(path))
            self._signature = signature
            self._resume = resume.model_copy(deep=True)
            return self._resume.model_copy(deep=True)
