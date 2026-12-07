from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.schemas.mentor import MentorChatRequest, MentorChatResponse, MentorStatusResponse
from app.services.mentor_service import chat_with_mentor, get_mentor_status_info

router = APIRouter(prefix="/mentor", tags=["mentor"])


@router.get("/status", response_model=MentorStatusResponse)
async def mentor_status(
    settings: Settings = Depends(get_settings),
) -> MentorStatusResponse:
    return await get_mentor_status_info(settings)


@router.post("/chat", response_model=MentorChatResponse)
async def mentor_chat(
    payload: MentorChatRequest,
    settings: Settings = Depends(get_settings),
) -> MentorChatResponse:
    return await chat_with_mentor(settings, payload)
