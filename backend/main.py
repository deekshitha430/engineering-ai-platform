from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from routers import stories, docs_gen, review, incidents, architecture

app = FastAPI(
    title="Engineering AI Platform",
    description="AI-powered engineering workflow: story breakdown, code review, API docs, incident analysis, architecture design.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(stories.router, prefix="/api")
app.include_router(docs_gen.router, prefix="/api")
app.include_router(review.router, prefix="/api")
app.include_router(incidents.router, prefix="/api")
app.include_router(architecture.router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok", "tools": ["story-breakdown", "api-docs", "code-review", "incident-analysis", "architecture"]}
