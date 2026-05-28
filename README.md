# Engineering AI Platform

An enterprise AI assistant platform for developers and engineering teams — not a chatbot, a real workflow tool.

**Think: Jira + GitHub + AI + Architecture Assistant**

## Tools

| Tool | What it does |
|------|-------------|
| **AI Story Breakdown** | Input a feature request → backend tasks, frontend tasks, DB changes, API contracts, estimates, risks |
| **API Doc Generator** | Paste an OpenAPI spec → full documentation with request/response examples and edge cases |
| **Code Review** | Paste code → security issues, code smells, missing validations, architecture problems |
| **Incident Analysis** | Paste logs/errors → root cause, immediate fixes, runbook |
| **Architecture Assistant** | Describe a system → architecture diagram, DB strategy, Kafka design, scaling plan |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| AI | Claude (Anthropic) — streaming responses |
| Backend | FastAPI + Python |
| Frontend | React 18 + React Router + Tailwind CSS |
| Markdown | react-markdown + remark-gfm + rehype-highlight |
| Infra | Docker Compose |

## Quick Start

```bash
# 1. Clone and configure
cp .env.example .env
# Add your Anthropic API key to .env

# 2. Run with Docker
docker compose up --build

# 3. Open
http://localhost:3000
```

### Local dev (no Docker)

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## API Endpoints

```
POST /api/stories/breakdown     — AI story breakdown
POST /api/docs/generate         — API documentation generator
POST /api/review/code           — Code review
POST /api/incidents/analyze     — Incident analysis
POST /api/architecture/design   — Architecture design

GET  /health                    — Health check
GET  /docs                      — Swagger UI
```

All AI endpoints return `text/event-stream` (SSE) with chunks:
```
data: {"status": "start"}
data: {"chunk": "## Summary\n..."}
data: {"status": "done"}
```

## Example: Story Breakdown

**Input:**
```json
{ "story": "Build user authentication with MFA", "team_size": 2 }
```

**Output (streamed):**
```markdown
## Summary
Implement secure authentication with TOTP-based MFA...

## Backend Tasks
- **JWT Auth Service** — issue/validate tokens, 8h, M
- **MFA enrollment endpoint** — TOTP secret generation, 4h, S
...

## Database Changes
ALTER TABLE users ADD COLUMN mfa_secret VARCHAR(64)...

## Estimate Summary
| Tier     | Hours |
|----------|-------|
| Backend  | 24    |
| Frontend | 16    |
| Total    | **L — 5 days** |
```

## Project Structure

```
engineering-ai-platform/
├── backend/
│   ├── main.py                  # FastAPI app
│   ├── services/ai.py           # Claude streaming client
│   └── routers/
│       ├── stories.py           # Story breakdown
│       ├── docs_gen.py          # API doc generator
│       ├── review.py            # Code review
│       ├── incidents.py         # Incident analysis
│       └── architecture.py     # Architecture design
└── frontend/
    └── src/
        ├── App.jsx              # Router + layout
        ├── lib/stream.js        # SSE streaming client
        ├── components/
        │   ├── Sidebar.jsx
        │   └── OutputPanel.jsx  # Markdown renderer
        └── pages/               # One page per tool
```
