from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from .routes import (
    health_router,
    languages_router,
    analyze_router,
    generate_router,
    upload_router,
    execute_router
)
from .security import (
    enforce_max_body_size,
    get_allowed_origins,
    rate_limit,
    require_api_auth,
)

app = FastAPI(
    title="Nila TestLab Deterministic API",
    description="Educational test case synthesis and validation backend.",
    version="2.4.0"
)

# Environment-based CORS configuration (no wildcard '*' origins)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-API-Key"],
)

# Public read-only status/registry endpoints
app.include_router(health_router, prefix="/api", tags=["System"])
app.include_router(languages_router, prefix="/api", tags=["Languages"])

# Public stateless analysis, generation, and upload endpoints (protected by rate limiting + size bounds)
analyze_deps = [
    Depends(enforce_max_body_size(128 * 1024)),
    Depends(rate_limit("analyze", 60, "NILA_RATE_LIMIT_ANALYZE")),
]
generate_deps = [
    Depends(enforce_max_body_size(256 * 1024)),
    Depends(rate_limit("generate", 45, "NILA_RATE_LIMIT_GENERATE")),
]
upload_deps = [
    Depends(enforce_max_body_size(6 * 1024 * 1024)),
    Depends(rate_limit("upload", 20, "NILA_RATE_LIMIT_UPLOAD")),
]
app.include_router(analyze_router, prefix="/api", tags=["Analysis"], dependencies=analyze_deps)
app.include_router(generate_router, prefix="/api", tags=["Generation"], dependencies=generate_deps)
app.include_router(upload_router, prefix="/api", tags=["Upload"], dependencies=upload_deps)

# Legacy execution router (disabled by default in Normal Mode; strictly protected by NILA_API_TOKEN)
auth_deps = [Depends(require_api_auth)]
app.include_router(execute_router, prefix="/api", tags=["Execution"], dependencies=auth_deps)

@app.get("/")
def root():
    return {
        "service": "Nila TestLab API",
        "version": "2.4.0",
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)

