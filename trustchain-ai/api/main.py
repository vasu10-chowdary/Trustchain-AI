"""
TrustChain AI — FastAPI Backend
Secure Multi-Agent Research Pipeline with ArmorIQ SDK
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from routers import jobs, audit, approvals, ws

app = FastAPI(
    title="TrustChain AI API",
    description="Secure Multi-Agent Research Pipeline with Cryptographic Delegation using ArmorIQ",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ───────────────────────────────────────────────────────────────────
app.include_router(jobs.router, prefix="/api")
app.include_router(audit.router, prefix="/api")
app.include_router(approvals.router, prefix="/api")
app.include_router(ws.router)


@app.get("/")
async def root():
    return {
        "name": "TrustChain AI API",
        "version": "1.0.0",
        "status": "operational",
        "armoriq": "enabled",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "trustchain-ai-api"}


# Seed demo data on startup
@app.on_event("startup")
async def startup():
    from db.store import create_job
    from armoriq import sdk as armoriq

    # Pre-seed one completed demo job
    demo_job = create_job(
        topic="AI Trends in Healthcare",
        description="Research the latest AI applications in healthcare, diagnostics, and drug discovery",
        priority="high",
    )
    # Seed some audit entries
    armoriq._write_audit(
        job_id=demo_job["id"], agent="system", action="startup",
        authorization="system", scope="system:init",
        result="initialized", risk_score=0, status="success",
        metadata={"version": "1.0.0"},
    )
