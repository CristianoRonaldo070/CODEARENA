from typing import Literal
from pydantic import BaseModel, Field, field_validator


class MentorStatusResponse(BaseModel):
    enabled: bool
    available: bool
    model: str | None = None
    message: str


class MentorHistoryItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=4000)


class MentorChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: list[MentorHistoryItem] = Field(default_factory=list, max_length=12)
    context: str | None = Field(default=None, max_length=1000)

    @field_validator("message")
    @classmethod
    def message_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Message cannot be blank.")
        return value.strip()


class MentorChatResponse(BaseModel):
    reply: str
    model: str
