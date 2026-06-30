"""
ArmorIQ SDK — Faithful simulation for TrustChain AI hackathon demo.

Implements the core ArmorIQ primitives:
  - capture_plan()  : Capture and hash an execution plan
  - delegate()      : Issue scoped delegation tokens (JWT-signed)
  - invoke()        : Verify a token before executing an agent action
  - audit_log()     : Write an immutable, HMAC-signed audit entry
  - verify_signature(): Verify any ArmorIQ-signed payload

Cryptography used:
  - JWT (HS256) for delegation tokens
  - HMAC-SHA256 for audit log integrity
  - SHA-256 for intent hashing
"""

import hashlib
import hmac
import json
import time
import uuid
from datetime import datetime, timezone
from typing import Any

import jwt

# ─── Master secret (in prod this comes from HSM / env) ────────────────────────
ARMORIQ_SECRET = "armoriq-master-secret-trustchain-ai-2025"
ARMORIQ_AUDIT_KEY = "armoriq-audit-hmac-key-immutable"
JWT_ALGORITHM = "HS256"
TOKEN_TTL_SECONDS = 3600


# ─── Scope definitions ─────────────────────────────────────────────────────────
AGENT_SCOPES = {
    "planner": ["plan:create", "plan:delegate", "read:request"],
    "research": ["web:search", "web:read", "file:read"],
    "analysis": ["data:analyze", "data:summarize", "file:read"],
    "report": ["report:generate", "report:format", "file:write"],
}

BLOCKED_SCOPE_ACTIONS = {
    "research": ["db:delete", "db:write", "file:delete", "admin:*", "network:*"],
    "analysis": ["db:delete", "db:write", "file:delete", "admin:*", "web:search", "network:*"],
    "report": ["db:delete", "db:write", "file:delete", "admin:*", "web:search", "data:analyze", "network:*"],
    "planner": ["db:delete", "db:write", "file:delete", "admin:*", "network:*"],
}


# ─── In-memory audit store (replace with DB in prod) ──────────────────────────
_audit_log: list[dict] = []
_pending_approvals: dict[str, dict] = {}
_plan_store: dict[str, dict] = {}


# ─── Core SDK functions ────────────────────────────────────────────────────────

def capture_plan(topic: str, description: str, agents: list[str], job_id: str) -> dict:
    """
    ArmorIQ.capture_plan()
    Hashes the execution intent and stores a policy-bound plan record.
    Returns a plan object with intent_hash and policy.
    """
    plan_payload = {
        "topic": topic,
        "description": description,
        "agents": agents,
        "job_id": job_id,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    plan_json = json.dumps(plan_payload, sort_keys=True)
    intent_hash = hashlib.sha256(plan_json.encode()).hexdigest()

    plan = {
        "plan_id": str(uuid.uuid4()),
        "job_id": job_id,
        "intent_hash": intent_hash,
        "policy": {
            "max_agents": 4,
            "allowed_agents": agents,
            "require_human_approval_for": ["db:delete", "db:write", "file:delete", "admin:*"],
            "audit_all_actions": True,
            "token_ttl": TOKEN_TTL_SECONDS,
        },
        "payload": plan_payload,
        "captured_at": datetime.now(timezone.utc).isoformat(),
        "status": "captured",
    }

    _plan_store[plan["plan_id"]] = plan

    _write_audit(
        job_id=job_id,
        agent="armoriq",
        action="capture_plan",
        authorization="system",
        scope="plan:create",
        result="captured",
        risk_score=0,
        status="success",
        metadata={"intent_hash": intent_hash, "plan_id": plan["plan_id"]},
    )

    return plan


def delegate(agent_name: str, plan_id: str, job_id: str, delegated_by: str = "planner") -> dict:
    """
    ArmorIQ.delegate()
    Issues a cryptographically-signed, scoped delegation token (JWT) to an agent.
    The token encodes exactly what the agent is allowed to do — nothing more.
    """
    if agent_name not in AGENT_SCOPES:
        raise ValueError(f"Unknown agent: {agent_name}")

    scopes = AGENT_SCOPES[agent_name]
    token_id = str(uuid.uuid4())
    issued_at = int(time.time())
    expires_at = issued_at + TOKEN_TTL_SECONDS

    payload = {
        "jti": token_id,
        "sub": agent_name,
        "iss": "armoriq",
        "aud": "trustchain-ai",
        "iat": issued_at,
        "exp": expires_at,
        "scope": scopes,
        "plan_id": plan_id,
        "job_id": job_id,
        "delegated_by": delegated_by,
        "policy_version": "1.0",
    }

    token = jwt.encode(payload, ARMORIQ_SECRET, algorithm=JWT_ALGORITHM)

    # Compute HMAC signature over the full token for extra integrity
    sig = hmac.new(
        ARMORIQ_AUDIT_KEY.encode(), token.encode(), hashlib.sha256
    ).hexdigest()

    delegation = {
        "token_id": token_id,
        "agent": agent_name,
        "token": token,
        "signature": sig,
        "scopes": scopes,
        "plan_id": plan_id,
        "job_id": job_id,
        "delegated_by": delegated_by,
        "issued_at": datetime.fromtimestamp(issued_at, tz=timezone.utc).isoformat(),
        "expires_at": datetime.fromtimestamp(expires_at, tz=timezone.utc).isoformat(),
        "status": "active",
    }

    _write_audit(
        job_id=job_id,
        agent=delegated_by,
        action=f"delegate → {agent_name}",
        authorization=token_id,
        scope=", ".join(scopes),
        result="token_issued",
        risk_score=0,
        status="success",
        metadata={"token_id": token_id, "agent": agent_name, "scopes": scopes},
    )

    return delegation


def invoke(token: str, action: str, agent_name: str, job_id: str, metadata: dict | None = None) -> dict:
    """
    ArmorIQ.invoke()
    Verifies a delegation token before executing an agent action.
    Checks: token validity, scope authorization, expiry, policy.
    Returns an invoke_result with authorized=True/False and a reason.
    """
    metadata = metadata or {}
    timestamp = datetime.now(timezone.utc).isoformat()

    # ── 1. Decode & verify JWT ──
    try:
        payload = jwt.decode(
            token,
            ARMORIQ_SECRET,
            algorithms=[JWT_ALGORITHM],
            audience="trustchain-ai",
        )
    except jwt.ExpiredSignatureError:
        result = _build_invoke_result(False, "TOKEN_EXPIRED", agent_name, action, job_id, risk_score=8)
        _write_audit(job_id=job_id, agent=agent_name, action=action, authorization="expired",
                     scope=action, result="blocked", risk_score=8, status="blocked", metadata=metadata)
        return result
    except jwt.InvalidTokenError as e:
        result = _build_invoke_result(False, f"INVALID_TOKEN: {e}", agent_name, action, job_id, risk_score=9)
        _write_audit(job_id=job_id, agent=agent_name, action=action, authorization="invalid",
                     scope=action, result="blocked", risk_score=9, status="blocked", metadata=metadata)
        return result

    # ── 2. Subject must match agent ──
    if payload.get("sub") != agent_name:
        result = _build_invoke_result(False, "AGENT_MISMATCH", agent_name, action, job_id, risk_score=9)
        _write_audit(job_id=job_id, agent=agent_name, action=action, authorization="mismatch",
                     scope=action, result="blocked", risk_score=9, status="blocked", metadata=metadata)
        return result

    # ── 3. Check scope authorization ──
    allowed_scopes = payload.get("scope", [])
    if not _is_action_in_scope(action, allowed_scopes):
        # Check if this is a known blocked action requiring human approval
        blocked = BLOCKED_SCOPE_ACTIONS.get(agent_name, [])
        requires_approval = any(
            action.startswith(b.replace("*", "")) for b in blocked
        )

        approval_id = None
        if requires_approval:
            approval_id = _create_approval_request(
                job_id=job_id,
                agent_name=agent_name,
                action=action,
                reason=f"Action '{action}' is outside the delegated scope for {agent_name}",
                policy=f"Allowed scopes: {', '.join(allowed_scopes)}",
                risk_score=9,
                token=token,
            )

        result = _build_invoke_result(
            authorized=False,
            reason=f"SCOPE_VIOLATION: '{action}' not in delegated scopes",
            agent=agent_name,
            action=action,
            job_id=job_id,
            risk_score=9,
            requires_approval=requires_approval,
            approval_id=approval_id,
        )
        _write_audit(job_id=job_id, agent=agent_name, action=action,
                     authorization=payload.get("jti", ""),
                     scope=action, result="blocked", risk_score=9,
                     status="blocked" if not requires_approval else "pending_approval",
                     metadata={**metadata, "approval_id": approval_id})
        return result

    # ── 4. All checks passed ──
    result = _build_invoke_result(True, "AUTHORIZED", agent_name, action, job_id, risk_score=0,
                                  token_id=payload.get("jti"))
    _write_audit(job_id=job_id, agent=agent_name, action=action,
                 authorization=payload.get("jti", ""),
                 scope=action, result="executed", risk_score=0, status="success",
                 metadata=metadata)
    return result


def approve_action(approval_id: str, approved_by: str = "admin") -> dict:
    """Human approves a blocked action — execution can resume."""
    if approval_id not in _pending_approvals:
        return {"success": False, "error": "Approval not found"}

    approval = _pending_approvals[approval_id]
    approval["status"] = "approved"
    approval["approved_by"] = approved_by
    approval["approved_at"] = datetime.now(timezone.utc).isoformat()

    _write_audit(
        job_id=approval["job_id"],
        agent="admin",
        action=f"approve → {approval['agent']}:{approval['action']}",
        authorization=approved_by,
        scope="admin:approve",
        result="approved",
        risk_score=2,
        status="success",
        metadata={"approval_id": approval_id, "approved_by": approved_by},
    )
    return {"success": True, "approval": approval}


def reject_action(approval_id: str, rejected_by: str = "admin") -> dict:
    """Human rejects a blocked action."""
    if approval_id not in _pending_approvals:
        return {"success": False, "error": "Approval not found"}

    approval = _pending_approvals[approval_id]
    approval["status"] = "rejected"
    approval["rejected_by"] = rejected_by
    approval["rejected_at"] = datetime.now(timezone.utc).isoformat()

    _write_audit(
        job_id=approval["job_id"],
        agent="admin",
        action=f"reject → {approval['agent']}:{approval['action']}",
        authorization=rejected_by,
        scope="admin:reject",
        result="rejected",
        risk_score=0,
        status="success",
        metadata={"approval_id": approval_id},
    )
    return {"success": True, "approval": approval}


def get_audit_logs(job_id: str | None = None, limit: int = 100, offset: int = 0) -> list[dict]:
    """Retrieve audit logs, optionally filtered by job_id."""
    logs = _audit_log
    if job_id:
        logs = [l for l in logs if l.get("job_id") == job_id]
    return list(reversed(logs))[offset : offset + limit]


def get_pending_approvals(job_id: str | None = None) -> list[dict]:
    approvals = list(_pending_approvals.values())
    if job_id:
        approvals = [a for a in approvals if a.get("job_id") == job_id]
    return [a for a in approvals if a.get("status") == "pending"]


def get_plan(plan_id: str) -> dict | None:
    return _plan_store.get(plan_id)


def verify_signature(token: str) -> dict:
    """Verify an ArmorIQ delegation token and return decoded payload."""
    try:
        payload = jwt.decode(
            token, ARMORIQ_SECRET, algorithms=[JWT_ALGORITHM], audience="trustchain-ai"
        )
        sig = hmac.new(ARMORIQ_AUDIT_KEY.encode(), token.encode(), hashlib.sha256).hexdigest()
        return {"valid": True, "payload": payload, "signature": sig[:16] + "..."}
    except Exception as e:
        return {"valid": False, "error": str(e)}


# ─── Private helpers ───────────────────────────────────────────────────────────

def _is_action_in_scope(action: str, scopes: list[str]) -> bool:
    """Check if an action matches any of the allowed scopes (supports wildcard)."""
    for scope in scopes:
        if scope == action:
            return True
        if scope.endswith(":*"):
            prefix = scope[:-2]
            if action.startswith(prefix + ":"):
                return True
    return False


def _build_invoke_result(
    authorized: bool,
    reason: str,
    agent: str,
    action: str,
    job_id: str,
    risk_score: int = 0,
    requires_approval: bool = False,
    approval_id: str | None = None,
    token_id: str | None = None,
) -> dict:
    return {
        "authorized": authorized,
        "reason": reason,
        "agent": agent,
        "action": action,
        "job_id": job_id,
        "risk_score": risk_score,
        "requires_approval": requires_approval,
        "approval_id": approval_id,
        "token_id": token_id,
        "verified_at": datetime.now(timezone.utc).isoformat(),
    }


def _write_audit(
    job_id: str,
    agent: str,
    action: str,
    authorization: str,
    scope: str,
    result: str,
    risk_score: int,
    status: str,
    metadata: dict | None = None,
) -> dict:
    """Write an HMAC-signed immutable audit entry."""
    entry_id = str(uuid.uuid4())
    timestamp = datetime.now(timezone.utc).isoformat()

    entry = {
        "id": entry_id,
        "timestamp": timestamp,
        "job_id": job_id,
        "agent": agent,
        "action": action,
        "authorization": authorization,
        "scope": scope,
        "result": result,
        "risk_score": risk_score,
        "status": status,
        "metadata": metadata or {},
    }

    # HMAC-SHA256 signature over the entry for tamper-proof integrity
    entry_json = json.dumps(
        {k: v for k, v in entry.items() if k != "hmac_signature"}, sort_keys=True
    )
    entry["hmac_signature"] = hmac.new(
        ARMORIQ_AUDIT_KEY.encode(), entry_json.encode(), hashlib.sha256
    ).hexdigest()

    _audit_log.append(entry)
    return entry


def _create_approval_request(
    job_id: str,
    agent_name: str,
    action: str,
    reason: str,
    policy: str,
    risk_score: int,
    token: str,
) -> str:
    approval_id = str(uuid.uuid4())
    _pending_approvals[approval_id] = {
        "id": approval_id,
        "job_id": job_id,
        "agent": agent_name,
        "action": action,
        "reason": reason,
        "policy": policy,
        "risk_score": risk_score,
        "token": token,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    return approval_id
