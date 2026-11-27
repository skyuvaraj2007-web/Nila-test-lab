from fastapi import APIRouter, HTTPException, status
from ..models.schemas import (
    ExecuteRequest,
    ExecuteResponse,
    ExecuteTestsRequest,
    ExecuteTestsResponse
)
from ..services.execution_service import execution_service
from ..security import is_server_execution_enabled

router = APIRouter()


def _ensure_server_execution_allowed():
    if not is_server_execution_enabled():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "Server-side code execution is disabled in Normal Mode. "
                "Customer and reference code must execute in client-side browser WebAssembly/Web Workers."
            ),
        )


@router.post("/execute", response_model=ExecuteResponse, summary="Execute single code snippet in sandbox")
@router.post("/execute/code", response_model=ExecuteResponse, summary="Execute single code snippet in sandbox (alias)")
async def execute_code_endpoint(req: ExecuteRequest):
    """
    Disabled by default in Normal Mode to prevent host subprocess execution.
    """
    _ensure_server_execution_allowed()
    try:
        return execution_service.execute_code(req)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Execution service failure: {str(e)}"
        )

@router.post("/execute-tests", response_model=ExecuteTestsResponse, summary="Execute test suite against student code")
@router.post("/execute/test-suite", response_model=ExecuteTestsResponse, summary="Execute test suite against student code (alias)")
async def execute_tests_endpoint(req: ExecuteTestsRequest):
    """
    Disabled by default in Normal Mode to prevent host subprocess execution.
    """
    _ensure_server_execution_allowed()
    try:
        return execution_service.execute_test_suite(req)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Test harness failure: {str(e)}"
        )
