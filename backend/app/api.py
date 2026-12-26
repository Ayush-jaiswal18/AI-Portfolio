from fastapi import APIRouter, Depends, HTTPException, Request

from .ai_service import ask_candidate, get_groq_client
from .candidate_context import CandidateContextError, PortfolioContextCache
from .config import Settings
from .conversation import ConversationManager
from .resume_service import (
    EmptyResumeError,
    InvalidResumeError,
    ResumeCache,
    ResumeNotFoundError,
    ResumeParseError,
    parse_resume,
)
from .schemas import (
    ChatRequest,
    ChatResponse,
    HealthResponse,
    PortfolioContext,
    ResetChatRequest,
    ResetChatResponse,
    Resume,
    WelcomeResponse,
)

router = APIRouter()


def get_resume(settings: Settings, cache: ResumeCache) -> Resume:
    if not settings.resume_pdf_path.is_file():
        raise HTTPException(
            status_code=503,
            detail="The resume file is currently unavailable.",
        )

    try:
        client = get_groq_client(settings)
        return cache.get(
            settings.resume_pdf_path,
            lambda text: parse_resume(text, client, settings.groq_model),
        )
    except ResumeNotFoundError as error:
        raise HTTPException(
            status_code=503,
            detail="The resume file is currently unavailable.",
        ) from error
    except (InvalidResumeError, EmptyResumeError) as error:
        raise HTTPException(
            status_code=422,
            detail="The configured resume PDF is invalid or has no extractable text.",
        ) from error
    except ResumeParseError as error:
        raise HTTPException(
            status_code=502,
            detail="The resume could not be processed.",
        ) from error


def get_portfolio_context(
    settings: Settings,
    cache: PortfolioContextCache,
) -> PortfolioContext:
    try:
        return cache.get(settings.portfolio_context_path)
    except CandidateContextError as error:
        raise HTTPException(
            status_code=503,
            detail="The curated portfolio information is currently unavailable.",
        ) from error


def enforce_rate_limit(request: Request) -> None:
    client_key = request.client.host if request.client else "unknown"
    retry_after = request.app.state.rate_limiter.check(client_key)
    if retry_after is not None:
        raise HTTPException(
            status_code=429,
            detail="Request limit exceeded. Please try again later.",
            headers={"Retry-After": str(retry_after)},
        )


@router.get("/", response_model=WelcomeResponse)
def home() -> WelcomeResponse:
    return WelcomeResponse(
        message="Welcome to the AyushAI developer portfolio API."
    )


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse()


@router.post(
    "/chat",
    response_model=ChatResponse,
    dependencies=[Depends(enforce_rate_limit)],
)
def chat(request: ChatRequest, http_request: Request) -> ChatResponse:
    settings: Settings = http_request.app.state.settings
    resume = get_resume(settings, http_request.app.state.resume_cache)
    portfolio_context = get_portfolio_context(
        settings,
        http_request.app.state.portfolio_context_cache,
    )
    client = get_groq_client(settings)

    conversation_manager: ConversationManager = (
        http_request.app.state.conversation_manager
    )
    session_id = request.session_id
    history = (
        conversation_manager.get_history(session_id)
        if session_id is not None
        else None
    )
    if history is None:
        session_id = conversation_manager.create_session()
        history = []

    answer = ask_candidate(
        request.question,
        resume,
        portfolio_context,
        history,
        client,
        settings.groq_model,
    )
    conversation_manager.add_exchange(session_id, request.question, answer)
    return ChatResponse(session_id=session_id, answer=answer)


@router.post(
    "/chat/reset",
    response_model=ResetChatResponse,
    dependencies=[Depends(enforce_rate_limit)],
)
def reset_chat(
    request: ResetChatRequest,
    http_request: Request,
) -> ResetChatResponse:
    conversation_manager: ConversationManager = (
        http_request.app.state.conversation_manager
    )
    conversation_manager.reset(request.session_id)
    return ResetChatResponse(
        session_id=request.session_id,
        message="Conversation reset.",
    )
