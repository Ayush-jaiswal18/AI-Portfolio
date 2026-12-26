import os
import unittest
from dataclasses import replace
from types import SimpleNamespace
from unittest.mock import Mock, patch

import httpx
from fastapi.testclient import TestClient
from groq import APITimeoutError, RateLimitError

from backend import main
from backend.app import api
from backend.app.ai_service import (
    AIProviderRateLimitError,
    AIProviderTimeoutError,
    create_chat_completion,
    get_groq_client,
)
from backend.app.config import Settings, get_settings
from backend.app.schemas import Resume


class APIEndpointTests(unittest.TestCase):
    def setUp(self):
        self.settings = replace(
            get_settings(),
            cors_origins=("https://portfolio.example",),
        )
        self.app = main.create_app(self.settings)
        self.client = TestClient(self.app)
        self.resume_patch = patch.object(
            api,
            "get_resume",
            return_value=Resume(name="Ayush", skills=["Python"]),
        )
        self.resume_patch.start()
        self.addCleanup(self.resume_patch.stop)
        self.groq_client = Mock()
        self.groq_client.chat.completions.create.return_value = SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(content="Python is listed.")
                )
            ]
        )
        self.groq_patch = patch.object(
            api,
            "get_groq_client",
            return_value=self.groq_client,
        )
        self.groq_patch.start()
        self.addCleanup(self.groq_patch.stop)

    def test_welcome_and_health_do_not_require_groq_or_resume(self):
        with patch.object(api, "get_resume") as get_resume:
            welcome = self.client.get("/")
            health = self.client.get("/health")

        self.assertEqual(welcome.status_code, 200)
        self.assertEqual(welcome.json()["status"], "ok")
        self.assertIn("AyushAI", welcome.json()["message"])
        self.assertEqual(health.json(), {"status": "ok"})
        get_resume.assert_not_called()

    def test_question_validation_returns_safe_error_shape(self):
        blank = self.client.post("/chat", json={"question": "   "})
        too_long = self.client.post("/chat", json={"question": "x" * 2001})

        for response in (blank, too_long):
            self.assertEqual(response.status_code, 422)
            self.assertEqual(
                set(response.json()["error"]),
                {"code", "message"},
            )
            self.assertEqual(
                response.json()["error"]["code"],
                "validation_error",
            )

    def test_cors_allows_configured_frontend_origin(self):
        response = self.client.options(
            "/chat",
            headers={
                "Origin": "https://portfolio.example",
                "Access-Control-Request-Method": "POST",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "https://portfolio.example",
        )

    def test_default_cors_allows_local_vite_origins(self):
        with patch.dict(os.environ, {}, clear=True):
            settings = Settings.from_environment()

        for origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
            with self.subTest(origin=origin):
                app = main.create_app(settings)
                response = TestClient(app).options(
                    "/chat",
                    headers={
                        "Origin": origin,
                        "Access-Control-Request-Method": "POST",
                        "Access-Control-Request-Headers": "content-type",
                    },
                )

                self.assertEqual(response.status_code, 200)
                self.assertEqual(
                    response.headers["access-control-allow-origin"],
                    origin,
                )
                health = TestClient(app).get(
                    "/health",
                    headers={"Origin": origin},
                )
                self.assertEqual(
                    health.headers["access-control-expose-headers"],
                    "Retry-After",
                )

    def test_rate_limit_returns_429_and_retry_after(self):
        limited_settings = replace(self.settings, rate_limit_requests=1)
        limited_app = main.create_app(limited_settings)
        client = TestClient(limited_app)

        first = client.post("/chat", json={"question": "List one skill."})
        second = client.post("/chat", json={"question": "List another skill."})

        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 429)
        self.assertEqual(second.json()["error"]["code"], "rate_limited")
        self.assertIn("retry-after", second.headers)

    def test_missing_api_key_returns_safe_service_error(self):
        missing_key_settings = replace(self.settings, groq_api_key=None)
        missing_key_app = main.create_app(missing_key_settings)

        with patch.object(
            api,
            "get_resume",
            return_value=Resume(name="Ayush"),
        ), patch.object(api, "get_groq_client", get_groq_client):
            response = TestClient(missing_key_app).post(
                "/chat",
                json={"question": "What is listed?"},
            )

        self.assertEqual(response.status_code, 503)
        self.assertEqual(
            response.json()["error"]["code"],
            "ai_service_unavailable",
        )
        self.assertNotIn("key", response.text.lower())

    def test_upstream_timeout_returns_safe_gateway_error(self):
        client = Mock()
        client.chat.completions.create.side_effect = APITimeoutError(
            request=httpx.Request("POST", "https://api.groq.com")
        )

        with patch.object(api, "get_groq_client", return_value=client):
            response = self.client.post(
                "/chat",
                json={"question": "What is listed?"},
            )

        self.assertEqual(response.status_code, 504)
        self.assertEqual(
            response.json()["error"]["code"],
            "ai_provider_timeout",
        )
        self.assertNotIn("api.groq.com", response.text)

    def test_internal_error_does_not_expose_exception_details(self):
        with self.assertLogs("backend.main", level="ERROR"):
            with patch.object(
                api,
                "get_resume",
                side_effect=RuntimeError("private internal traceback"),
            ):
                response = TestClient(
                    self.app,
                    raise_server_exceptions=False,
                ).post("/chat", json={"question": "What is listed?"})

        self.assertEqual(response.status_code, 500)
        self.assertEqual(response.json()["error"]["code"], "internal_error")
        self.assertNotIn("private internal traceback", response.text)


class GroqErrorMappingTests(unittest.TestCase):
    def test_provider_rate_limit_is_translated(self):
        response = httpx.Response(
            429,
            request=httpx.Request("POST", "https://api.groq.com"),
        )
        provider_error = RateLimitError(
            "provider limit",
            response=response,
            body=None,
        )
        client = Mock()
        client.chat.completions.create.side_effect = provider_error

        with self.assertRaises(AIProviderRateLimitError):
            create_chat_completion(client, "test-model", [])

    def test_provider_timeout_is_translated(self):
        provider_error = APITimeoutError(
            request=httpx.Request("POST", "https://api.groq.com")
        )
        client = Mock()
        client.chat.completions.create.side_effect = provider_error

        with self.assertRaises(AIProviderTimeoutError):
            create_chat_completion(client, "test-model", [])


if __name__ == "__main__":
    unittest.main()
