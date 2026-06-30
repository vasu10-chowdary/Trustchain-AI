"""Human approvals router."""

from fastapi import APIRouter, HTTPException, Query
from armoriq import sdk as armoriq
from models.schemas import ApproveActionRequest, RejectActionRequest

router = APIRouter(prefix="/approvals", tags=["approvals"])


@router.get("")
async def get_pending_approvals(job_id: str | None = Query(None)):
    return armoriq.get_pending_approvals(job_id=job_id)


@router.post("/{approval_id}/approve")
async def approve_action(approval_id: str, body: ApproveActionRequest):
    result = armoriq.approve_action(approval_id, approved_by=body.approved_by)
    if not result["success"]:
        raise HTTPException(status_code=404, detail=result.get("error", "Not found"))
    return result


@router.post("/{approval_id}/reject")
async def reject_action(approval_id: str, body: RejectActionRequest):
    result = armoriq.reject_action(approval_id, rejected_by=body.rejected_by)
    if not result["success"]:
        raise HTTPException(status_code=404, detail=result.get("error", "Not found"))
    return result


@router.get("/armoriq/status")
async def armoriq_status():
    """Overall ArmorIQ security status."""
    logs = armoriq.get_audit_logs(limit=1000)
    blocked = sum(1 for l in logs if l.get("status") == "blocked")
    pending = len(armoriq.get_pending_approvals())
    return {
        "total_invocations": len(logs),
        "blocked_invocations": blocked,
        "pending_approvals": pending,
        "audit_entries": len(logs),
        "security_score": max(0, 100 - blocked * 4),
    }
