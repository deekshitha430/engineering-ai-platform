from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from services.ai import stream_response

router = APIRouter(prefix="/stories", tags=["Story Breakdown"])

SYSTEM = """You are a senior engineering lead at a fintech company (similar to Mastercard or Stripe).
Break down the given feature request into a detailed engineering plan.

Structure your response with these exact sections using markdown:

## Summary
What we're building and the business value.

## Backend Tasks
For each task: **Task name** — description, estimate (hours), complexity (S/M/L/XL)

## Frontend Tasks
Same format as backend tasks.

## Database Changes
Tables to create/modify, new indexes, migration steps.

## API Contracts
Endpoint: METHOD /path
Request body schema and response schema with examples.

## Security Considerations
Auth requirements, input validation, PII handling, rate limiting, audit logging.

## Risks & Dependencies
Technical risks, external service dependencies, potential blockers.

## Estimate Summary
| Tier | Hours | Notes |
|------|-------|-------|
| Backend | X | ... |
| Frontend | X | ... |
| QA | X | ... |
| **Total** | **X** | t-shirt size |

Be specific and realistic. Write like a real engineering spec."""


class StoryRequest(BaseModel):
    story: str
    context: str = ""
    team_size: int = 2


@router.post("/breakdown")
async def breakdown(req: StoryRequest):
    prompt = f"Feature Request: {req.story}"
    if req.context:
        prompt += f"\n\nAdditional Context: {req.context}"
    prompt += f"\n\nTeam size: {req.team_size} engineers."
    return StreamingResponse(stream_response(SYSTEM, prompt), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
