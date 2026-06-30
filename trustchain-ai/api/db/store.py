"""
In-memory job store for TrustChain AI demo.
In production, replace with PostgreSQL + Prisma ORM.
"""

import uuid
from datetime import datetime, timezone
from models.schemas import AgentInfo, AgentStatus, JobResponse, JobStatus

# ─── In-memory stores ──────────────────────────────────────────────────────────
_jobs: dict[str, dict] = {}
_agent_configs: dict[str, dict] = {
    "planner": {
        "display_name": "Planner Agent",
        "allowed_tools": ["plan_creation", "task_decomposition", "agent_delegation"],
        "blocked_tools": ["db_write", "db_delete", "file_delete"],
        "icon": "🧠",
    },
    "research": {
        "display_name": "Research Agent",
        "allowed_tools": ["web_search", "web_read", "document_fetch"],
        "blocked_tools": ["db_write", "db_delete", "file_delete", "admin_ops"],
        "icon": "🔍",
    },
    "analysis": {
        "display_name": "Analysis Agent",
        "allowed_tools": ["data_analysis", "summarization", "pattern_detection"],
        "blocked_tools": ["web_search", "db_write", "db_delete", "admin_ops"],
        "icon": "📊",
    },
    "report": {
        "display_name": "Report Agent",
        "allowed_tools": ["report_generation", "formatting", "export"],
        "blocked_tools": ["web_search", "db_delete", "admin_ops", "data_analysis"],
        "icon": "📄",
    },
}


def create_job(topic: str, description: str, priority: str) -> dict:
    job_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    job = {
        "id": job_id,
        "topic": topic,
        "description": description,
        "priority": priority,
        "status": JobStatus.PENDING,
        "plan_id": None,
        "intent_hash": None,
        "agents": {},
        "result": None,
        "created_at": now,
        "started_at": None,
        "completed_at": None,
        "security_score": 100,
        "total_actions": 0,
        "blocked_actions": 0,
        "pending_approvals": 0,
        "delegations": {},
    }
    _jobs[job_id] = job
    return job


def get_job(job_id: str) -> dict | None:
    return _jobs.get(job_id)


def get_all_jobs() -> list[dict]:
    return list(reversed(list(_jobs.values())))


def update_job(job_id: str, **kwargs) -> dict | None:
    if job_id not in _jobs:
        return None
    _jobs[job_id].update(kwargs)
    return _jobs[job_id]


def update_agent(job_id: str, agent_name: str, **kwargs) -> None:
    if job_id not in _jobs:
        return
    if agent_name not in _jobs[job_id]["agents"]:
        cfg = _agent_configs.get(agent_name, {})
        _jobs[job_id]["agents"][agent_name] = {
            "id": str(uuid.uuid4()),
            "name": agent_name,
            "display_name": cfg.get("display_name", agent_name),
            "status": AgentStatus.IDLE,
            "scope": [],
            "allowed_tools": cfg.get("allowed_tools", []),
            "blocked_tools": cfg.get("blocked_tools", []),
            "execution_time_ms": None,
            "delegation_token_id": None,
            "authorization_status": None,
            "current_action": None,
            "output": None,
            "error": None,
            "started_at": None,
            "completed_at": None,
        }
    _jobs[job_id]["agents"][agent_name].update(kwargs)


def get_stats() -> dict:
    jobs = list(_jobs.values())
    running = sum(1 for j in jobs if j["status"] == JobStatus.RUNNING)
    completed = sum(1 for j in jobs if j["status"] == JobStatus.COMPLETED)
    blocked = sum(j.get("blocked_actions", 0) for j in jobs)
    pending = sum(j.get("pending_approvals", 0) for j in jobs)
    delegations = sum(len(j.get("delegations", {})) for j in jobs)
    avg_security = (
        sum(j.get("security_score", 100) for j in jobs) // len(jobs) if jobs else 100
    )
    return {
        "running_agents": running * 4,
        "completed_tasks": sum(
            len([a for a in j.get("agents", {}).values() if a.get("status") == AgentStatus.COMPLETED])
            for j in jobs
        ),
        "blocked_actions": blocked,
        "pending_approvals": pending,
        "delegations": delegations,
        "security_score": avg_security,
        "total_jobs": len(jobs),
        "running_jobs": running,
        "completed_jobs": completed,
    }
