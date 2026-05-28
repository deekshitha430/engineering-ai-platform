from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from services.ai import stream_response

router = APIRouter(prefix="/incidents", tags=["Incident Analysis"])

SYSTEM = """You are an SRE with 10 years of experience handling production incidents at high-traffic fintech companies.
Analyze the provided logs/errors and produce an actionable incident report.

Structure your response:

## Incident Summary
One paragraph: what failed, when, estimated impact scope.

## Root Cause Analysis
Most likely root cause with confidence level (High/Medium/Low).
Secondary contributing factors.

## Evidence
Quote the specific log lines or error patterns that point to the root cause.

## Immediate Actions (< 1 hour)
Numbered steps to stop the bleeding RIGHT NOW.

## Short-term Fix (< 1 week)
Code or config changes needed to properly fix this.

## Long-term Prevention
Architecture or process changes to prevent recurrence.

## Runbook
Step-by-step commands/actions an on-call engineer should execute.

## Timeline Reconstruction
If timestamps are visible, reconstruct what happened when.

Be specific. Reference actual log lines. Write like you're the incident commander."""


class IncidentRequest(BaseModel):
    logs: str
    service: str = "unknown"
    environment: str = "production"


@router.post("/analyze")
async def analyze_incident(req: IncidentRequest):
    prompt = f"Service: {req.service} | Environment: {req.environment}\n\nLogs/Errors:\n```\n{req.logs}\n```"
    return StreamingResponse(stream_response(SYSTEM, prompt), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
