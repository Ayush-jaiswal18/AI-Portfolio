import logging

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

if __package__:
    from .app.ai_service import (
        AIConfigurationError,
        AIProviderRateLimitError,
        AIProviderTimeoutError,
        AIProviderUnavailableError,
        AIResponseError,
    )
    from .app.api import router
    from .app.candidate_context import PortfolioContextCache
    from .app.config import Settings, get_settings
    from .app.conversation import ConversationManager
    from .app.rate_limiter import InMemoryRateLimiter
    from .app.resume_service import (
        EmptyResumeError,
        InvalidResumeError,
        ResumeCache,
        ResumeFileError,
        ResumeParseError,
    )
    from .app.schemas import ApiErrorDetail, ApiErrorResponse
else:
    from app.ai_service import (
        AIConfigurationError,
        AIProviderRateLimitError,
        AIProviderTimeoutError,
        AIProviderUnavailableError,
        AIResponseError,
    )
    from app.api import router
    from app.candidate_context import PortfolioContextCache
    from app.config import Settings, get_settings
    from app.conversation import ConversationManager
    from app.rate_limiter import InMemoryRateLimiter
    from app.resume_service import (
        EmptyResumeError,
        InvalidResumeError,
        ResumeCache,
        ResumeFileError,
        ResumeParseError,
    )
    from app.schemas import ApiErrorDetail, ApiErrorResponse

logger = logging.getLogger(__name__)


def _error_response(
    status_code: int,
    code: str,
    message: str,
    headers: dict[str, str] | None = None,
) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content=ApiErrorResponse(
            error=ApiErrorDetail(code=code, message=message)
        ).model_dump(),
        headers=headers,
    )


def create_app(settings: Settings | None = None) -> FastAPI:
    app_settings = settings or get_settings()
    app = FastAPI(title="AyushAI API", version="1.0.0")
    app.state.settings = app_settings
    app.state.resume_cache = ResumeCache()
    app.state.portfolio_context_cache = PortfolioContextCache()
    app.state.conversation_manager = ConversationManager(
        ttl_seconds=app_settings.conversation_ttl_seconds,
        max_turns=app_settings.conversation_max_turns,
    )
    app.state.rate_limiter = InMemoryRateLimiter(
        limit=app_settings.rate_limit_requests,
        window_seconds=app_settings.rate_limit_window_seconds,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(app_settings.cors_origins),
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
        expose_headers=["Retry-After"],
    )

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        request: Request,
        error: RequestValidationError,
    ) -> JSONResponse:
        return _error_response(
            422,
            "validation_error",
            "The request is invalid. Check the fields and try again.",
        )

    @app.exception_handler(HTTPException)
    async def http_error_handler(
        request: Request,
        error: HTTPException,
    ) -> JSONResponse:
        codes = {
            404: "not_found",
            422: "invalid_request",
            429: "rate_limited",
            502: "upstream_error",
            503: "service_unavailable",
        }
        message = (
            error.detail
            if isinstance(error.detail, str)
            else "The request could not be completed."
        )
        return _error_response(
            error.status_code,
            codes.get(error.status_code, "request_error"),
            message,
            error.headers,
        )

    @app.exception_handler(ResumeFileError)
    async def resume_file_error_handler(
        request: Request,
        error: ResumeFileError,
    ) -> JSONResponse:
        if isinstance(error, (InvalidResumeError, EmptyResumeError)):
            return _error_response(
                422,
                "invalid_resume",
                "The configured resume PDF is invalid or has no extractable text.",
            )
        return _error_response(
            503,
            "resume_unavailable",
            "The resume file is currently unavailable.",
        )

    @app.exception_handler(ResumeParseError)
    async def resume_parse_error_handler(
        request: Request,
        error: ResumeParseError,
    ) -> JSONResponse:
        return _error_response(
            502,
            "resume_processing_failed",
            "The resume could not be processed.",
        )

    @app.exception_handler(AIConfigurationError)
    async def ai_configuration_error_handler(
        request: Request,
        error: AIConfigurationError,
    ) -> JSONResponse:
        return _error_response(
            503,
            "ai_service_unavailable",
            "The AI service is not configured.",
        )

    @app.exception_handler(AIProviderRateLimitError)
    async def ai_rate_limit_error_handler(
        request: Request,
        error: AIProviderRateLimitError,
    ) -> JSONResponse:
        return _error_response(
            503,
            "ai_provider_rate_limited",
            "The AI provider is temporarily rate-limited. Please try again later.",
        )

    @app.exception_handler(AIProviderTimeoutError)
    async def ai_timeout_error_handler(
        request: Request,
        error: AIProviderTimeoutError,
    ) -> JSONResponse:
        return _error_response(
            504,
            "ai_provider_timeout",
            "The AI provider took too long to respond. Please try again.",
        )

    @app.exception_handler(AIProviderUnavailableError)
    async def ai_provider_error_handler(
        request: Request,
        error: AIProviderUnavailableError,
    ) -> JSONResponse:
        return _error_response(
            502,
            "ai_provider_error",
            "The AI provider could not complete the request.",
        )

    @app.exception_handler(AIResponseError)
    async def ai_response_error_handler(
        request: Request,
        error: AIResponseError,
    ) -> JSONResponse:
        return _error_response(
            502,
            "ai_response_invalid",
            "The AI provider returned an unusable response.",
        )

    @app.exception_handler(Exception)
    async def unexpected_error_handler(
        request: Request,
        error: Exception,
    ) -> JSONResponse:
        logger.exception("Unhandled error while processing request.")
        return _error_response(
            500,
            "internal_error",
            "An unexpected error occurred. Please try again later.",
        )

    app.include_router(router)
    return app


app = create_app()
