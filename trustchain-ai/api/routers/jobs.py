"""Jobs router — CRUD for research jobs."""

import asyncio
from fastapi import APIRouter, BackgroundTasks, HTTPException
from models.schemas import CreateJobRequest, JobResponse, JobStatus
from db import store
from agents import orchestrator

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("", status_code=201)
async def create_job(body: CreateJobRequest, background_tasks: BackgroundTasks):
    """Create a new research job."""
    job = store.create_job(body.topic, body.description, body.priority)
    return {"id": job["id"], "status": job["status"], "topic": job["topic"],
            "created_at": job["created_at"]}


@router.get("")
async def list_jobs():
    """List all research jobs (newest first)."""
    jobs = store.get_all_jobs()
    return [_serialize_job(j) for j in jobs]


@router.get("/{job_id}")
async def get_job(job_id: str):
    """Get a specific job with full agent details."""
    job = store.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return _serialize_job(job)


@router.post("/{job_id}/execute")
async def execute_job(job_id: str, background_tasks: BackgroundTasks):
    """Trigger pipeline execution for a job."""
    job = store.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["status"] not in [JobStatus.PENDING, JobStatus.FAILED]:
        raise HTTPException(status_code=400, detail=f"Job is already {job['status']}")

    background_tasks.add_task(
        orchestrator.run_pipeline, job_id, job["topic"], job["description"]
    )
    return {"message": "Pipeline started", "job_id": job_id}


@router.get("/stats/summary")
async def get_stats():
    """Dashboard stats."""
    return store.get_stats()


def _serialize_job(job: dict) -> dict:
    agents_list = list(job.get("agents", {}).values())
    return {
        "id": job["id"],
        "topic": job["topic"],
        "description": job["description"],
        "priority": job["priority"],
        "status": job["status"],
        "plan_id": job.get("plan_id"),
        "intent_hash": job.get("intent_hash"),
        "agents": agents_list,
        "result": job.get("result"),
        "created_at": job["created_at"],
        "started_at": job.get("started_at"),
        "completed_at": job.get("completed_at"),
        "security_score": job.get("security_score", 100),
        "total_actions": job.get("total_actions", 0),
        "blocked_actions": job.get("blocked_actions", 0),
        "pending_approvals": job.get("pending_approvals", 0),
    }
