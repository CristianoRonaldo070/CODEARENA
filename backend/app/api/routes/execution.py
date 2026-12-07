from fastapi import APIRouter, Depends, HTTPException, status

from app.config import Settings, get_settings
from app.schemas.execution import ExecutionRequest, ExecutionResponse, ExecutionStatusResponse
from app.services.code_executor import execute_in_docker, get_execution_status_info

router = APIRouter(prefix="/execution", tags=["execution"])


@router.get("/status", response_model=ExecutionStatusResponse)
async def execution_status(
    settings: Settings = Depends(get_settings),
) -> ExecutionStatusResponse:
    return get_execution_status_info(settings)


@router.post("", response_model=ExecutionResponse, include_in_schema=False)
async def execute_code_alias() -> None:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Use /api/execute")
