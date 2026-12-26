from typing import Literal

from pydantic import BaseModel, Field, field_validator


class PortfolioProject(BaseModel):
    name: str
    description: str
    technologies: list[str]
    github_url: str | None = None
    live_demo_url: str | None = None


class PortfolioContext(BaseModel):
    full_name: str
    location: str
    github_url: str
    linkedin_url: str
    projects: list[PortfolioProject] = Field(min_length=4, max_length=4)
    skills: dict[str, list[str]]
    education: list[str]
    experience: list[str]
    achievements: list[str]


class Experience(BaseModel):
    company: str | None = None
    role: str | None = None
    duration: str | None = None
    description: str | None = None
    skills_used: list[str] = Field(default_factory=list)


class Resume(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    total_experience_years: float | None = None
    skills: list[str] = Field(default_factory=list)
    experiences: list[Experience] = Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    projects: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    session_id: str | None = Field(default=None, min_length=16, max_length=128)

    @field_validator("question")
    @classmethod
    def question_must_not_be_blank(cls, value: str) -> str:
        question = value.strip()
        if not question:
            raise ValueError("Question must not be blank.")
        return question


class ChatResponse(BaseModel):
    status: Literal["ok"] = "ok"
    session_id: str
    answer: str


class ResetChatRequest(BaseModel):
    session_id: str = Field(min_length=16, max_length=128)


class ResetChatResponse(BaseModel):
    status: Literal["ok"] = "ok"
    session_id: str
    message: str


class WelcomeResponse(BaseModel):
    status: Literal["ok"] = "ok"
    message: str


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"


class ApiErrorDetail(BaseModel):
    code: str
    message: str


class ApiErrorResponse(BaseModel):
    error: ApiErrorDetail
