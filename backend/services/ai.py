import json
import os
import anthropic

_client = None

def get_client() -> anthropic.AsyncAnthropic:
    global _client
    if _client is None:
        key = os.getenv("ANTHROPIC_API_KEY")
        if not key:
            raise RuntimeError("ANTHROPIC_API_KEY not set")
        _client = anthropic.AsyncAnthropic(api_key=key)
    return _client

MODEL = "claude-sonnet-4-6"


async def stream_response(system: str, user: str, max_tokens: int = 4096):
    """Yields SSE-formatted chunks. Handles missing API key gracefully."""
    try:
        client = get_client()
    except RuntimeError as e:
        yield f"data: {json.dumps({'error': str(e)})}\n\n"
        return

    yield f"data: {json.dumps({'status': 'start'})}\n\n"
    async with client.messages.stream(
        model=MODEL,
        max_tokens=max_tokens,
        system=system,
        messages=[{"role": "user", "content": user}],
    ) as stream:
        async for text in stream.text_stream:
            yield f"data: {json.dumps({'chunk': text})}\n\n"
    yield f"data: {json.dumps({'status': 'done'})}\n\n"
