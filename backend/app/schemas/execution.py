from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator

SupportedLanguage = Literal["python", "java", "c", "cpp", "javascript"]


class ExecutionLimits(BaseModel):
    timeout_seconds: int
    memory_limit: str
    cpu_limit: str
    max_output_bytes: int


class ExecutionStatusResponse(BaseModel):
    enabled: bool
    docker_available: bool
    supported_languages: list[SupportedLanguage]
    message: str
    limits: ExecutionLimits


class ExecutionRequest(BaseModel):
    language: SupportedLanguage
    code: str = Field(..., min_length=1, max_length=20000)
    stdin: str = Field(default="", max_length=4096)

    @field_validator("code")
    @classmethod
    def code_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Source code cannot be empty or whitespace only.")
        return value


class ExecutionResponse(BaseModel):
    success: bool
    status: Literal["completed", "compile_error", "runtime_error", "timeout", "disabled", "error"]
    stdout: str = ""
    stderr: str = ""
    execution_time_ms: Optional[int] = None
    message: str
