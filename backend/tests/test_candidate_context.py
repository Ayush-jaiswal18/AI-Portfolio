import tempfile
import unittest
from pathlib import Path

from backend.app.candidate_context import (
    CandidateContextError,
    PortfolioContextCache,
)


class PortfolioContextCacheTests(unittest.TestCase):
    def test_bundled_context_contains_exactly_the_verified_projects(self):
        path = Path(__file__).resolve().parents[1] / "portfolio_context.json"
        context = PortfolioContextCache().get(path)

        self.assertEqual(
            [project.name for project in context.projects],
            ["Eventora", "SiteBuilder AI", "RTC Draw App", "AyushAI"],
        )
        self.assertEqual(
            context.projects[0].github_url,
            "https://github.com/Ayush-jaiswal18/Eventora",
        )
        self.assertEqual(
            context.projects[1].live_demo_url,
            "https://site-builder-ai-psi.Netlify.app/",
        )
        self.assertEqual(context.projects[2].live_demo_url, None)
        self.assertEqual(
            context.projects[3].github_url,
            "https://github.com/Ayush-jaiswal18/AI-Portfolio",
        )
        self.assertEqual(
            context.projects[3].live_demo_url,
            "https://aj-portfolioai.netlify.app/",
        )
        self.assertIn(
            "First Prize — Mini Project Exhibition for RestyAI.",
            context.achievements,
        )
        self.assertNotIn("RestyAI", [project.name for project in context.projects])

    def test_loads_and_caches_verified_portfolio_context(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "portfolio_context.json"
            path.write_text(
                """
                {
                  "full_name": "Ayush Deepak Jaiswal",
                  "location": "Nagpur, India",
                  "github_url": "https://github.com/Ayush-jaiswal18",
                  "linkedin_url": "https://www.linkedin.com/in/ayush--jaiswal/",
                  "projects": [
                    {"name": "One", "description": "Details.", "technologies": []},
                    {"name": "Two", "description": "Details.", "technologies": []},
                    {"name": "Three", "description": "Details.", "technologies": []},
                    {"name": "Four", "description": "Details.", "technologies": []}
                  ],
                  "skills": {"Languages": ["Python"]},
                  "education": [],
                  "experience": [],
                  "achievements": []
                }
                """,
                encoding="utf-8",
            )
            cache = PortfolioContextCache()

            first = cache.get(path)
            first.projects.clear()
            second = cache.get(path)

        self.assertEqual(len(second.projects), 4)
        self.assertEqual(second.full_name, "Ayush Deepak Jaiswal")

    def test_rejects_missing_or_invalid_portfolio_context(self):
        cache = PortfolioContextCache()
        with tempfile.TemporaryDirectory() as directory:
            missing_path = Path(directory) / "missing.json"
            invalid_path = Path(directory) / "invalid.json"
            invalid_path.write_text('{"projects": []}', encoding="utf-8")

            with self.assertRaises(CandidateContextError):
                cache.get(missing_path)
            with self.assertRaises(CandidateContextError):
                cache.get(invalid_path)


if __name__ == "__main__":
    unittest.main()
