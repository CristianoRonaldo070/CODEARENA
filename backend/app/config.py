from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "CODEARENA API"
    app_env: str = "development"
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Execution settings (disabled by default for security)
    code_execution_enabled: bool = False
    execution_timeout_seconds: int = 5
    execution_memory_limit: str = "128m"
    execution_cpu_limit: str = "0.5"
    execution_pids_limit: int = 64
    execution_max_output_bytes: int = 16384
    execution_docker_image_python: str = "python:3.12-alpine"
    execution_docker_image_node: str = "node:22-alpine"
    execution_docker_image_gcc: str = "gcc:14-bookworm"
    execution_docker_image_java: str = "eclipse-temurin:21-jdk-alpine"

    # Ollama settings (disabled by default)
    ollama_enabled: bool = False
    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_model: str = "llama3.2"
    ollama_timeout_seconds: int = 30

    # Security limits
    max_request_body_bytes: int = 65536

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
