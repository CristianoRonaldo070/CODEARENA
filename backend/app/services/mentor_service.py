import httpx
from fastapi import HTTPException, status

from app.config import Settings
from app.schemas.mentor import MentorChatRequest, MentorChatResponse, MentorStatusResponse

SYSTEM_PROMPT = (
    "You are CODEARENA AI Mentor, a patient computer science tutor for students and "
    "beginner programmers. Explain concepts clearly, concisely, and accurately with "
    "short examples. Focus strictly on programming, algorithms, data structures, "
    "debugging, and computer science learning."
)


async def get_mentor_status_info(settings: Settings) -> MentorStatusResponse:
    if not settings.ollama_enabled:
        return MentorStatusResponse(
            enabled=False,
            available=False,
            model=None,
            message="AI Mentor is disabled (OLLAMA_ENABLED=false). Configure a local Ollama model to enable it.",
        )

    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.get(f"{settings.ollama_base_url.rstrip('/')}/api/tags")
            if resp.status_code != 200:
                return MentorStatusResponse(
                    enabled=True,
                    available=False,
                    model=None,
                    message="Local Ollama service did not respond as ready.",
                )
            data = resp.json()
            models = [m.get("name", "") for m in data.get("models", []) if isinstance(m, dict)]
            active_model = settings.ollama_model
            if models and not any(active_model in m for m in models):
                return MentorStatusResponse(
                    enabled=True,
                    available=False,
                    model=None,
                    message=f"Ollama is running, but configured model '{active_model}' is not pulled locally.",
                )
            return MentorStatusResponse(
                enabled=True,
                available=True,
                model=active_model,
                message="Local Ollama AI Mentor is connected.",
            )
    except Exception:
        return MentorStatusResponse(
            enabled=True,
            available=False,
            model=None,
            message="Unable to reach local Ollama service. Ensure Ollama is running on the server.",
        )


async def chat_with_mentor(
    settings: Settings, payload: MentorChatRequest
) -> MentorChatResponse:
    if not settings.ollama_enabled:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI Mentor is disabled on this server (OLLAMA_ENABLED=false).",
        )

    messages: list[dict[str, str]] = [{"role": "system", "content": SYSTEM_PROMPT}]
    if payload.context:
        messages.append(
            {"role": "system", "content": f"Current learner context: {payload.context}"}
        )
    for item in payload.history:
        messages.append({"role": item.role, "content": item.content})
    messages.append({"role": "user", "content": payload.message})

    try:
        async with httpx.AsyncClient(timeout=float(settings.ollama_timeout_seconds)) as client:
            resp = await client.post(
                f"{settings.ollama_base_url.rstrip('/')}/api/chat",
                json={
                    "model": settings.ollama_model,
                    "messages": messages,
                    "stream": False,
                },
            )
            if resp.status_code != 200:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail="Local AI model returned an error response.",
                )
            data = resp.json()
            reply = (
                data.get("message", {}).get("content", "").strip()
                if isinstance(data, dict)
                else ""
            )
            if not reply:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail="Local AI model returned an empty response.",
                )
            return MentorChatResponse(reply=reply, model=settings.ollama_model)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Local Ollama model service is currently unreachable.",
        )
