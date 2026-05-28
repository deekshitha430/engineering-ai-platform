from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from services.ai import stream_response

router = APIRouter(prefix="/docs", tags=["API Docs Generator"])

SYSTEM = """You are a senior technical writer at a fintech company, expert in API documentation.
Given an OpenAPI spec, endpoint definition, or code, generate complete documentation.

Structure your response:

## Overview
What this API does and when to use it.

## Authentication
How to authenticate, token types, scopes required.

## Endpoints
For each endpoint:
### METHOD /path — Short description
**Request**
```json
{ example request body }
```
**Response (200)**
```json
{ example response }
```
**Error Responses**
| Code | Meaning | When it occurs |

## Request/Response Field Reference
Table: Field | Type | Required | Description | Example

## Edge Cases & Gotchas
Pagination, rate limits, null values, empty arrays, large payloads.

## Code Examples
Curl, Python (httpx), JavaScript (fetch) — production-ready, not toy examples.

## Changelog
Note any breaking changes or deprecations if visible in the spec."""


class DocsRequest(BaseModel):
    spec: str
    format: str = "openapi"


@router.post("/generate")
async def generate_docs(req: DocsRequest):
    prompt = f"Generate documentation for this API spec ({req.format}):\n\n```\n{req.spec}\n```"
    return StreamingResponse(stream_response(SYSTEM, prompt, max_tokens=5000),
                             media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
