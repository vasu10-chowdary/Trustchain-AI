"""Pydantic models for TrustChain AI API."""

from datetime import datetime
from enum import Enum
from typing import Any
from pydantic import BaseModel


class AgentStatus(str, Enum):
    IDLE = "idle"
    RUNNING = "running"
    COMPLETED = "completed"
    BLOCKED = "blocked"
    WAITING_APPROVAL = "waiting_approval"
    ERROR = "error"


class JobStatus(str, Enum):
    PENDING = "pending"
    PLANNING = "planning"
    RUNNING = "running"
    BLOCKED = "blocked"
    COMPLETED = "completed"
    FAILED = "failed"


class ApprovalStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class AuditStatus(str, Enum):
    SUCCESS = "success"
    BLOCKED = "blocked"
    PENDING_APPROVAL = "pending_approval"
    APPROVED = "approved"
    REJECTED = "rejected"


# ─── Request models ────────────────────────────────────────────────────────────

class CreateJobRequest(BaseModel):
    topic: str
    description: str = ""
    priority: str = "medium"  # low | medium | high | critical


class ApproveActionRequest(BaseModel):
    approved_by: str = "admin"


class RejectActionRequest(BaseModel):
    rejected_by: str = "admin"
    reason: str = ""


# ─── Response models ───────────────────────────────────────────────────────────

class AgentInfo(BaseModel):
    id: str
    name: str
    display_name: str
    status: AgentStatus
    scope: list[str]
    allowed_tools: list[str]
    blocked_tools: list[str]
    execution_time_ms: int | None = None
    delegation_token_id: str | None = None
    authorization_status: str | None = None
    current_action: str | None = None
    output: str | None = None
    error: str | None = None
    started_at: str | None = None
    completed_at: str | None = None


class JobResponse(BaseModel):
    id: str
    topic: str
    description: str
    priority: str
    status: JobStatus
    plan_id: str | None = None
    intent_hash: str | None = None
    agents: list[AgentInfo] = []
    result: str | None = None
    created_at: str
    started_at: str | None = None
    completed_at: str | None = None
    security_score: int = 100
    total_actions: int = 0
    blocked_actions: int = 0
    pending_approvals: int = 0


class AuditLogEntry(BaseModel):
    id: str
    timestamp: str
    job_id: str
    agent: str
    action: str
    authorization: str
    scope: str
    result: str
    risk_score: int
    status: str
    metadata: dict[str, Any] = {}
    hmac_signature: str = ""


class ApprovalRequest(BaseModel):
    id: str
    job_id: str
    agent: str
    action: str
    reason: str
    policy: str
    risk_score: int
    status: ApprovalStatus
    created_at: str
    approved_by: str | None = None
    approved_at: str | None = None
    rejected_by: str | None = None
    rejected_at: str | None = None


class ArmorIQStatus(BaseModel):
    plan_id: str | None = None
    intent_hash: str | None = None
    policy: dict[str, Any] = {}
    active_delegations: int = 0
    total_invocations: int = 0
    blocked_invocations: int = 0
    pending_approvals: int = 0
    audit_entries: int = 0
    security_score: int = 100


class WSMessage(BaseModel):
    type: str  # agent_update | job_update | approval_required | log_entry | completed
    job_id: str
    data: dict[str, Any]
    timestamp: str
