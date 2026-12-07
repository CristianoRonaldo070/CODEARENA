from fastapi import Depends, FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import execution, health, mentor
from app.config import Settings, get_settings
from app.schemas.execution import ExecutionRequest, ExecutionResponse
from app.services.code_executor import execute_in_docker


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description="Stateless REST API for CODEARENA (optional sandboxed Docker runner & local Ollama AI Mentor).",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
    )

    @app.middleware("http")
    async def limit_request_body_size(request: Request, call_next):
        content_length = request.headers.get("content-length")
        if content_length and int(content_length) > settings.max_request_body_bytes:
            return JSONResponse(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                content={"detail": "Request payload exceeds maximum allowed size."},
            )
        return await call_next(request)

    app.include_router(health.router, prefix="/api")
    app.include_router(execution.router, prefix="/api")
    app.include_router(mentor.router, prefix="/api")

    @app.post("/api/execute", response_model=ExecutionResponse, tags=["execution"])
    async def run_code(
        payload: ExecutionRequest,
        cfg: Settings = Depends(get_settings),
    ) -> ExecutionResponse:
        return execute_in_docker(
            settings=cfg,
            language=payload.language,
            code=payload.code,
            stdin=payload.stdin,
        )

    return app


app = create_app()
