from fastapi import APIRouter
from datetime import datetime, timezone
from ..models.schemas import HealthResponse
from ..security import is_server_execution_enabled

router = APIRouter()

@router.get("/health", response_model=HealthResponse)
def get_health():
    """
    Returns server operational status, version, and execution permission telemetry.
    Distinguishes client-side browser WebAssembly execution from server-side execution permission.
    """
    server_exec_enabled = is_server_execution_enabled()
    message = (
        "Backend active. Server-side execution is explicitly enabled "
        "(NILA_ENABLE_SERVER_EXECUTION=true) and requires API authentication."
        if server_exec_enabled
        else "Backend active. Server-side code execution is disabled "
             "(NILA_ENABLE_SERVER_EXECUTION=false); code execution runs client-side in browser WebAssembly/Web Workers."
    )
    return HealthResponse(
        status="healthy",
        timestamp=datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        version="2.4.0",
        service="Nila TestLab Deterministic Backend",
        execution_sandbox_available=server_exec_enabled,
        server_execution_enabled=server_exec_enabled,
        execution_mode="server-sandbox" if server_exec_enabled else "browser-wasm",
        message=message,
    )

