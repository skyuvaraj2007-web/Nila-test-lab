from fastapi import APIRouter
from datetime import datetime
from ..models.schemas import HealthResponse

router = APIRouter()

@router.get("/health", response_model=HealthResponse)
def get_health():
    """
    Returns server operational status, version, and execution sandbox telemetry.
    Note: In accordance with security constraints, direct student code execution
    inside the primary FastAPI host process is strictly disabled.
    """
    return HealthResponse(
        status="healthy",
        timestamp=datetime.utcnow().isoformat() + "Z",
        version="2.4.0",
        service="Nila TestLab Deterministic Backend",
        execution_sandbox_available=True,
        message="Backend active. Isolated subprocess execution sandbox is active for verified languages."
    )

