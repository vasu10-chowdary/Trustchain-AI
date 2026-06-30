"""Audit logs router."""

import csv
import io
from fastapi import APIRouter, Query
from fastapi.responses import StreamingResponse
from armoriq import sdk as armoriq

router = APIRouter(prefix="/audit", tags=["audit"])


@router.get("")
async def get_audit_logs(
    job_id: str | None = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    status: str | None = Query(None),
    agent: str | None = Query(None),
):
    logs = armoriq.get_audit_logs(job_id=job_id, limit=200, offset=0)

    if status:
        logs = [l for l in logs if l.get("status") == status]
    if agent:
        logs = [l for l in logs if l.get("agent") == agent]

    total = len(logs)
    logs = logs[offset : offset + limit]
    return {"total": total, "logs": logs}


@router.get("/export")
async def export_audit_logs(job_id: str | None = Query(None)):
    """Export audit logs as CSV."""
    logs = armoriq.get_audit_logs(job_id=job_id, limit=10000)

    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=[
        "timestamp", "agent", "action", "authorization",
        "scope", "result", "risk_score", "status", "job_id", "hmac_signature"
    ])
    writer.writeheader()
    for log in logs:
        writer.writerow({k: log.get(k, "") for k in writer.fieldnames})

    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode()),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=trustchain_audit_logs.csv"},
    )
