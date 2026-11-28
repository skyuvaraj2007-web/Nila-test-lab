"""
Deployment security controls for Nila TestLab AI:
- Environment-based API token authentication (never hardcoded)
- Environment-based CORS allowlist (no wildcard '*' in production)
- Server-side execution disablement guard for Normal Mode
"""

import os
import secrets
from typing import List
from fastapi import HTTPException, Request, status


def is_production_env() -> bool:
    return os.getenv("NILA_ENV", "development").strip().lower() == "production"


def is_auth_required() -> bool:
    if is_production_env():
        return True
    if os.getenv("NILA_REQUIRE_AUTH", "false").strip().lower() in ("1", "true", "yes"):
        return True
    if os.getenv("NILA_API_TOKEN", "").strip():
        return True
    return False


def get_allowed_origins() -> List[str]:
    raw = os.getenv("NILA_ALLOWED_ORIGINS", "")
    configured = [
        o.strip().rstrip("/")
        for o in raw.split(",")
        if o.strip() and o.strip() != "*"
    ]
    if is_production_env():
        return configured
    dev_defaults = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]
    # Merge without duplicates, preserving order
    merged = []
    for origin in configured + dev_defaults:
        if origin not in merged:
            merged.append(origin)
    return merged


def is_server_execution_enabled() -> bool:
    return os.getenv("NILA_ENABLE_SERVER_EXECUTION", "false").strip().lower() == "true"


async def require_api_auth(request: Request) -> None:
    """
    FastAPI dependency enforcing token authentication when enabled or in production.
    In local development with no NILA_API_TOKEN configured, allows local single-user access.
    """
    if not is_auth_required():
        return

    expected_token = os.getenv("NILA_API_TOKEN", "").strip()
    if not expected_token:
        # Fail closed if auth is required (e.g. production) but no token was provisioned
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is required, but NILA_API_TOKEN is not configured on the server."
        )

    provided_token = ""
    auth_header = request.headers.get("Authorization", "")
    if auth_header.lower().startswith("bearer "):
        provided_token = auth_header[7:].strip()
    elif request.headers.get("X-API-Key"):
        provided_token = request.headers.get("X-API-Key", "").strip()

    if not provided_token or not secrets.compare_digest(provided_token, expected_token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
