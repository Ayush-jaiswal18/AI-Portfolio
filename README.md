# AyushAI

**A portfolio for Ayush Deepak Jaiswal, Full Stack Developer and aspiring AI Engineer.** The React application presents verified work and experience, with a FastAPI-powered assistant that answers recruiter questions using resume and portfolio context.

[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-API-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![Groq](https://img.shields.io/badge/Groq-LLM-F55036?style=flat-square)](https://groq.com/)

## Live Demo

**[Open the live AyushAI portfolio](https://aj-portfolioai.netlify.app/)**

- Backend API: [https://ai-portfolio-e2oe.onrender.com/](https://ai-portfolio-e2oe.onrender.com/)
- Swagger documentation: [https://ai-portfolio-e2oe.onrender.com/docs](https://ai-portfolio-e2oe.onrender.com/docs)
- GitHub repository: [Ayush-jaiswal18/AI-Portfolio](https://github.com/Ayush-jaiswal18/AI-Portfolio)

## Contents

- [Live Demo](#live-demo)
- [Features](#features)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [AI workflow](#ai-workflow)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [API](#api)
- [Testing](#testing)
- [Deployment](#deployment)
- [Limitations](#limitations)
- [Author](#author)

## Features

- Responsive portfolio with About, Skills, Experience, Projects, Achievements, and Contact sections.
- Four featured projects with their available repository and demo links.
- Accessible AI chat drawer with Markdown responses, suggested questions, session history, reset, loading and error states.
- Resume-grounded answers augmented with curated project, skill, education, experience, and achievement facts.
- Cached resume parsing and portfolio context; rate-limited chat endpoints.
- Contact information is excluded from the candidate facts sent to the chat model. Extracted resume text is redacted before resume parsing requests.

## Screenshots

The repository includes this AyushAI project preview:

![AyushAI portfolio preview](frontend/public/projects/ayushai.webp)

A separate chatbot screenshot is not currently tracked in the repository. Open the portfolio locally and select **Ask AI** to view the current chat interface.

## Architecture

```mermaid
flowchart LR
    Visitor["Recruiter or visitor"] --> UI["React portfolio<br/>Netlify production<br/>aj-portfolioai.netlify.app"]
    UI -->|POST /chat| API["FastAPI service<br/>Render production<br/>ai-portfolio-e2oe.onrender.com"]
    API --> ResumeCache["Resume cache"]
    ResumeCache -->|Cache miss| PDF["Extract PDF text<br/>Redact email and phone"]
    PDF --> Parser["Groq structured resume parser"]
    Parser --> ResumeCache
    API --> PortfolioCache["Portfolio context cache"]
    PortfolioCache --> ContextJSON["backend/portfolio_context.json"]
    API --> Sessions["In-memory conversation manager"]
    ResumeCache --> Facts["Verified resume and portfolio facts"]
    PortfolioCache --> Facts
    Sessions --> History["Session conversation history"]
    Facts --> Prompt["Candidate context and chat prompt"]
    History --> Prompt
    Prompt --> LLM["Groq chat completion"]
    LLM --> API
    API --> UI
```

Portfolio display data lives in `frontend/src/data/`; the backend keeps its own verified assistant context in `backend/portfolio_context.json`. Keep descriptions, skills, achievements, and URLs consistent when either source changes. Resume and portfolio facts remain distinct in the prompt so the assistant can identify discrepancies rather than silently combine conflicting values.

## AI workflow

1. The backend extracts text from its configured resume PDF using `pypdf`.
2. Email addresses and phone numbers are redacted from extracted text before it is sent for structured parsing by the configured Groq model. The parsed result is validated with Pydantic and cached using the PDF's file signature.
3. `backend/portfolio_context.json` supplies supplementary verified project, skill, social, education, experience, and achievement details. Its validated contents are cached separately.
4. For a chat request, the backend combines the parsed resume and curated portfolio facts with the recent history for that session.
5. The Groq chat completion receives this context and the user question. The API returns the answer and session ID; the frontend renders Markdown with `react-markdown` and `remark-gfm`.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| UI and interaction | Motion, lucide-react |
| Chat client and rendering | Axios, react-markdown, remark-gfm |
| Backend | Python 3.11+, FastAPI, Pydantic, Uvicorn |
| AI and resume processing | Groq SDK, pypdf |
| Production hosting | Netlify (frontend), Render (backend) |

## Project structure

```text
.
├── backend/
│   ├── app/
│   │   ├── ai_service.py
│   │   ├── api.py
│   │   ├── candidate_context.py
│   │   ├── config.py
│   │   ├── conversation.py
│   │   ├── rate_limiter.py
│   │   ├── resume_service.py
│   │   └── schemas.py
│   ├── tests/               # unittest and FastAPI TestClient suites
│   ├── portfolio_context.json
│   ├── Ayush_Jaiswal_Resume_2026.pdf
│   └── main.py              # FastAPI application
├── frontend/
│   ├── public/
│   │   ├── projects/        # Project preview images
│   │   └── resume/          # Public resume download
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── achievements/
│       │   ├── chat/
│       │   ├── layout/
│       │   ├── projects/
│       │   ├── sections/
│       │   └── ui/
│       ├── data/            # Typed content, links, projects, achievements
│       ├── services/        # API and chat clients
│       └── types/           # Chat and API types
├── requirements.txt
├── pyproject.toml
├── uv.lock
└── render.yaml
```

## Local setup

Prerequisites: Python 3.11 or newer, `uv`, Node.js compatible with the installed Vite release, and npm.

From the repository root, install the Python environment and create the local backend environment file:

```powershell
uv sync
Copy-Item .env.example .env
```

Set `GROQ_API_KEY` in `.env`. Start the API from the repository root:

```powershell
uv run uvicorn backend.main:app --reload --port 8000
```

In another terminal, install and start the frontend:

```powershell
Set-Location frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open the Vite URL printed in the terminal. The backend health endpoint is `http://127.0.0.1:8000/health`; interactive API documentation is at `http://127.0.0.1:8000/docs`.

## Environment variables

### Backend

| Variable | Default | Purpose |
| --- | --- | --- |
| `GROQ_API_KEY` | Unset | Secret credential required for chat and resume parsing |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | Model name sent to Groq |
| `GROQ_TIMEOUT_SECONDS` | `30` | Provider request timeout |
| `RESUME_PDF_PATH` | `backend/Ayush_Jaiswal_Resume_2026.pdf` | Resume path; relative paths resolve from `backend/` |
| `CORS_ORIGINS` | Localhost origins | Comma-separated exact browser origins; set to the deployed frontend origin in production |
| `RATE_LIMIT_REQUESTS` | `30` | Requests allowed per client in the rate-limit window |
| `RATE_LIMIT_WINDOW_SECONDS` | `60` | Rate-limit window length |
| `CONVERSATION_TTL_SECONDS` | `1800` | Session inactivity lifetime |
| `CONVERSATION_MAX_TURNS` | `6` | Recent exchanges retained per conversation |

The safe example values are in the root `.env.example`. Do not commit `.env`, expose the Groq key in frontend configuration, or use wildcard CORS origins in production. Render supplies the service's `PORT`.

### Frontend

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://127.0.0.1:8000` | Public base URL of the FastAPI service |

The frontend example is `frontend/.env.example`. Vite embeds `VITE_` values in the browser bundle, so only public configuration belongs there.

## API

The API root is `/`. `GET /health` returns `{"status":"ok"}` and does not call Groq or validate the API key.

### Send a chat message

`POST /chat` accepts a nonblank question up to 2,000 characters and an optional session ID. Reuse the returned ID to continue a conversation.

```bash
curl -X POST http://127.0.0.1:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"question":"What projects has Ayush built?"}'
```

Example response:

```json
{
  "status": "ok",
  "session_id": "returned-session-id",
  "answer": "Ayush has built ..."
}
```

Subsequent request:

```json
{
  "question": "Tell me more about the first one.",
  "session_id": "returned-session-id"
}
```

### Reset a conversation

`POST /chat/reset` clears the server-side history for the supplied session:

```bash
curl -X POST http://127.0.0.1:8000/chat/reset \
  -H "Content-Type: application/json" \
  -d '{"session_id":"returned-session-id"}'
```

Errors use an `{"error":{"code":"...","message":"..."}}` JSON shape. Invalid requests return `422`; rate limiting returns `429` with a `Retry-After` header. Provider and service failures return safe error messages.

## Testing

Run backend tests from the repository root:

```powershell
uv run python -m unittest discover -s backend\tests -v
```

Run frontend checks from `frontend/`:

```powershell
npm run lint
npm run build
```

Backend tests use mocked Groq responses and do not require a live API key. The browser-facing assistant does require a configured backend and Groq credential to return live answers.

## Deployment

### Render backend

The backend is deployed on Render at [https://ai-portfolio-e2oe.onrender.com/](https://ai-portfolio-e2oe.onrender.com/), with interactive API documentation at [https://ai-portfolio-e2oe.onrender.com/docs](https://ai-portfolio-e2oe.onrender.com/docs). The root `render.yaml` describes the FastAPI web service, `/health` readiness check, and externally configured secrets. Configure `GROQ_API_KEY` as a secret and set `CORS_ORIGINS` to `https://aj-portfolioai.netlify.app` (no path or trailing slash). Keep the resume PDF and `backend/portfolio_context.json` in the service. The Blueprint has automatic deploys disabled.

### Netlify frontend

The frontend is deployed on Netlify at [https://aj-portfolioai.netlify.app/](https://aj-portfolioai.netlify.app/). It is built from `frontend/` using `npm ci`, `npm run build`, and `dist` as the output directory. Set `VITE_API_URL` to `https://ai-portfolio-e2oe.onrender.com` and ensure the exact Netlify origin is included in Render's `CORS_ORIGINS`.

The resume download is served from `/resume/Ayush_Jaiswal_Resume_2026.pdf`. The public resume contains contact information; review it before making the portfolio public.

## Limitations

- Conversation history, rate-limit counters, and resume/context caches are in-memory. They are cleared on restart and are not shared across instances; the current setup is intended for one service instance and one Uvicorn worker.
- Resume parsing and chat depend on Groq availability and the configured API key. Automated backend tests mock the provider.
- The assistant is grounded in curated portfolio information and parsed resume data; verify important decisions against the source materials.
- The standalone chatbot screenshot is not currently checked into the repository.

## Author

**Ayush Deepak Jaiswal** — Full Stack Developer & Aspiring AI Engineer

- GitHub: [Ayush-jaiswal18](https://github.com/Ayush-jaiswal18)
- LinkedIn: [ayush--jaiswal](https://www.linkedin.com/in/ayush--jaiswal/)
