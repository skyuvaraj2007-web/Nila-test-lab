"""
Deployment security controls for Nila TestLab AI:
- Environment-based API token authentication for privileged/legacy routes (never hardcoded or exposed to frontend)
- Environment-based CORS allowlist (no wildcard '*' in production)
- Server-side execution disablement guard for Normal Mode
- Per-IP sliding-window rate limiting and request-size limits for public stateless endpoints
"""

import math
import os
import secrets
import threading
import time
from collections import defaultdict, deque
from typing import Callable, Deque, Dict, List, Tuple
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
    capacitor_origins = [
        "https://localhost",
        "capacitor://localhost",
    ]
    if is_production_env():
        merged_prod = []
        for origin in configured + capacitor_origins:
            if origin not in merged_prod:
                merged_prod.append(origin)
        return merged_prod
    dev_defaults = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]
    # Merge without duplicates, preserving order
    merged = []
    for origin in configured + capacitor_origins + dev_defaults:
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


def get_client_ip(request: Request) -> str:
    """
    Extract client IP safely, preferring the leftmost X-Forwarded-For address when behind a proxy (e.g. Render).
    """
    forwarded = request.headers.get("X-Forwarded-For", "").strip()
    if forwarded:
        first_ip = forwarded.split(",")[0].strip()
        if first_ip:
            return first_ip
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


class SlidingWindowRateLimiter:
    """
    Thread-safe in-memory per-IP sliding-window rate limiter for public stateless endpoints.
    """

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._hits: Dict[Tuple[str, str], Deque[float]] = defaultdict(deque)

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()

    def check(self, bucket: str, client_ip: str, limit: int, window_seconds: int) -> Tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - window_seconds
        key = (bucket, client_ip)
        with self._lock:
            dq = self._hits[key]
            while dq and dq[0] <= cutoff:
                dq.popleft()
            if len(dq) >= limit:
                retry_after = max(1, int(math.ceil(dq[0] + window_seconds - now)))
                return False, retry_after
            dq.append(now)
            # Periodic opportunistic cleanup of stale keys to bound memory
            if len(self._hits) > 2048:
                stale_keys = [k for k, v in self._hits.items() if not v or v[-1] <= cutoff]
                for stale_key in stale_keys:
                    self._hits.pop(stale_key, None)
        return True, 0


_rate_limiter = SlidingWindowRateLimiter()


def reset_rate_limiter() -> None:
    _rate_limiter.reset()


def rate_limit(bucket: str, default_limit: int, env_var: str = "") -> Callable:
    """
    FastAPI dependency enforcing per-IP sliding-window rate limiting on public endpoints.
    """
    async def _dependency(request: Request) -> None:
        window_seconds = max(1, int(os.getenv("NILA_RATE_LIMIT_WINDOW_SECONDS", "60") or "60"))
        limit = default_limit
        if env_var:
            raw_limit = os.getenv(env_var, "").strip()
            if raw_limit:
                try:
                    limit = max(1, int(raw_limit))
                except ValueError:
                    limit = default_limit
        client_ip = get_client_ip(request)
        allowed, retry_after = _rate_limiter.check(bucket, client_ip, limit, window_seconds)
        if not allowed:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Rate limit exceeded for {bucket}. Please retry in {retry_after} seconds.",
                headers={"Retry-After": str(retry_after)},
            )

    return _dependency


_HTTP_413 = getattr(status, "HTTP_413_CONTENT_TOO_LARGE", 413)


def enforce_max_body_size(max_bytes: int) -> Callable:
    """
    FastAPI dependency rejecting oversized request payloads before handler execution.
    """
    async def _dependency(request: Request) -> None:
        content_length = request.headers.get("Content-Length")
        if content_length is not None:
            try:
                declared_size = int(content_length)
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid Content-Length header.",
                )
            if declared_size > max_bytes:
                raise HTTPException(
                    status_code=_HTTP_413,
                    detail=f"Request payload exceeds maximum allowed size of {max_bytes} bytes.",
                )
        body = await request.body()
        if len(body) > max_bytes:
            raise HTTPException(
                status_code=_HTTP_413,
                detail=f"Request payload exceeds maximum allowed size of {max_bytes} bytes.",
            )

    return _dependency
