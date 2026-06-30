# TrustChain AI

> **Secure Multi-Agent Research Pipeline with Cryptographic Delegation using ArmorIQ**

[![ArmorIQ](https://img.shields.io/badge/ArmorIQ-Enforced-6366f1?style=flat-square)](/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square)](https://fastapi.tiangolo.com)

---

## What is TrustChain AI?

TrustChain AI is an enterprise platform that solves the biggest problem in multi-agent AI:

> **"How can AI agents collaborate securely while maintaining trust, authorization, and complete auditability?"**

Every agent delegation is:
- ✅ **Cryptographically signed** with JWT (HS256)
- ✅ **Scope-enforced** — agents can only do what they're delegated to do
- ✅ **Human-in-the-loop** — unauthorized actions require admin approval
- ✅ **Immutably logged** with HMAC-SHA256 signed audit entries

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS |
| UI | Shadcn/UI, Framer Motion, Lucide React |
| Backend | FastAPI, Python 3.12 |
| Agent Orchestration | Async LangGraph-style pipeline |
| Security | ArmorIQ SDK (JWT + HMAC-SHA256) |
| Real-time | WebSocket |

---

## Quick Start

### 1. Start the Backend

```bash
cd api
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 2. Start the Frontend

```bash
cd web
npm install
npm run dev
```

Open: http://localhost:3000

### 3. With Docker

```bash
docker-compose up
```

---

## ArmorIQ Integration

The core of TrustChain AI is the ArmorIQ SDK simulation in [`api/armoriq/sdk.py`](api/armoriq/sdk.py):

```python
# Capture execution intent
plan = armoriq.capture_plan(topic, agents, job_id)
# → Returns SHA-256 intent_hash + policy

# Issue scoped delegation token to agent
delegation = armoriq.delegate("research", plan_id, job_id)
# → Returns JWT signed with HS256, scoped to: [web:search, web:read, file:read]

# Verify before every agent action
result = armoriq.invoke(token, "db:delete", "research", job_id)
# → BLOCKED: SCOPE_VIOLATION | Risk: 9/10 | Approval required

# Immutable audit entry (HMAC-SHA256 signed)
# → Written automatically to tamper-proof audit log
```

---

## Live Demo Walkthrough

1. Go to **Dashboard → Agents**
2. Click **"Run Live Demo"**
3. Watch the pipeline: User → Planner → Research → Analysis → Report
4. **Research Agent** attempts `db:delete` (unauthorized)
5. 🚨 **ArmorIQ blocks it** — approval panel appears
6. Click **Approve** → execution resumes
7. View full audit trail in **Audit Logs**

---

## Project Structure

```
trustchain-ai/
├── web/                          # Next.js 15 frontend
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   └── dashboard/
│   │       ├── page.tsx          # Main dashboard
│   │       ├── agents/page.tsx   # Live agent visualization
│   │       ├── jobs/page.tsx     # Research jobs
│   │       ├── armoriq/page.tsx  # ArmorIQ control center
│   │       ├── audit/page.tsx    # Audit logs
│   │       └── settings/page.tsx
│   └── components/
│       ├── landing/              # Hero, Features, Architecture...
│       └── dashboard/            # StatsCard, etc.
│
├── api/                          # FastAPI backend
│   ├── main.py                   # App entry point
│   ├── armoriq/sdk.py            # ArmorIQ SDK (JWT + HMAC)
│   ├── agents/orchestrator.py    # Multi-agent pipeline
│   ├── routers/                  # REST + WebSocket endpoints
│   └── db/store.py               # In-memory store
│
└── docker-compose.yml
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/jobs` | Create research job |
| GET | `/api/jobs` | List all jobs |
| POST | `/api/jobs/{id}/execute` | Start pipeline |
| GET | `/api/audit` | Get audit logs |
| GET | `/api/audit/export` | Export logs as CSV |
| GET | `/api/approvals` | Pending approvals |
| POST | `/api/approvals/{id}/approve` | Approve blocked action |
| WS | `/ws/{job_id}` | Live agent updates |

---

## Security Architecture

```
User Request
     ↓
Planner Agent → ArmorIQ.capture_plan() → SHA-256 intent hash
     ↓
ArmorIQ.delegate("research", scope=[web:search, web:read])
     ↓
Research Agent → ArmorIQ.invoke(token, "web:search") → ✅ AUTHORIZED
Research Agent → ArmorIQ.invoke(token, "db:delete") → ❌ BLOCKED → Human Approval
     ↓
Analysis Agent → ArmorIQ.invoke(token, "data:analyze") → ✅ AUTHORIZED
     ↓
Report Agent → ArmorIQ.invoke(token, "report:generate") → ✅ AUTHORIZED
     ↓
Final Report (Cryptographically signed, 100% audited)
```

---

Built for **ArmorIQ Hackathon 2025** — Team CipherForge
