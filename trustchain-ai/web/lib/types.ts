// Shared TypeScript types for TrustChain AI

export type AgentStatus = 'idle' | 'running' | 'completed' | 'blocked' | 'waiting_approval' | 'error';
export type JobStatus = 'pending' | 'planning' | 'running' | 'blocked' | 'completed' | 'failed';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type AuditStatus = 'success' | 'blocked' | 'pending_approval' | 'approved' | 'rejected';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type PolicyAction = 'allow' | 'block' | 'approval_required';
export type TimelineEventType =
  | 'plan_captured'
  | 'delegation_created'
  | 'agent_started'
  | 'tool_executed'
  | 'action_blocked'
  | 'approval_requested'
  | 'action_approved'
  | 'action_rejected'
  | 'agent_completed'
  | 'pipeline_completed'
  | 'error';

export interface Agent {
  id: string;
  name: string;
  display_name: string;
  status: AgentStatus;
  scope: string[];
  allowed_tools: string[];
  blocked_tools: string[];
  execution_time_ms?: number;
  delegation_token_id?: string;
  authorization_status?: string;
  current_action?: string;
  output?: string;
  error?: string;
  started_at?: string;
  completed_at?: string;
  trust_score?: number;
  delegated_by?: string;
  jwt_token?: string;
}

export interface Job {
  id: string;
  topic: string;
  description: string;
  priority: Priority;
  status: JobStatus;
  plan_id?: string;
  intent_hash?: string;
  agents: Agent[];
  result?: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
  security_score: number;
  total_actions: number;
  blocked_actions: number;
  pending_approvals: number;
  delegations?: Record<string, Record<string, unknown>>;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  job_id: string;
  agent: string;
  delegated_by?: string;
  action: string;
  authorization: string;
  scope: string;
  result: string;
  risk_score: number;
  status: AuditStatus;
  metadata: Record<string, unknown>;
  hmac_signature: string;
  jwt_token?: string;
  approval_status?: ApprovalStatus;
}

export interface ApprovalRequest {
  id: string;
  job_id: string;
  agent: string;
  action: string;
  reason: string;
  policy: string;
  risk_score: number;
  status: ApprovalStatus;
  created_at: string;
  approved_by?: string;
  approved_at?: string;
  rejected_by?: string;
  rejected_at?: string;
  required_permission?: string;
  current_scope?: string[];
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
}

export interface DashboardStats {
  running_agents: number;
  completed_tasks: number;
  blocked_actions: number;
  pending_approvals: number;
  delegations: number;
  security_score: number;
  total_jobs: number;
  running_jobs: number;
  completed_jobs: number;
  verification_rate?: number;
  avg_execution_time_ms?: number;
  trust_score?: number;
}

export interface WSMessage {
  type: 'agent_update' | 'job_update' | 'approval_required' | 'log_entry' | 'completed' | 'error' | 'pong';
  job_id: string;
  data: Record<string, unknown>;
  timestamp: string;
}

export interface TrustScore {
  agent: string;
  score: number;
  trend: 'up' | 'down' | 'stable';
  history: number[];
  blocked_count: number;
  total_count: number;
}

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  agent?: string;
  action?: string;
  timestamp: string;
  message: string;
  detail?: string;
  status: 'success' | 'blocked' | 'pending' | 'info';
  risk_score?: number;
  metadata?: Record<string, unknown>;
}

export interface PolicyRule {
  id: string;
  agent: string;
  action: string;
  policy_action: PolicyAction;
  reason?: string;
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
  editable?: boolean;
}

export interface DelegationPassport {
  agent_id: string;
  agent_name: string;
  issued_by: string;
  delegated_scope: string[];
  allowed_tools: string[];
  expiry_time: string;
  delegation_token: string;
  jwt_signature: string;
  verification_status: 'verified' | 'expired' | 'revoked';
  issued_at: string;
  plan_hash: string;
}

export interface CryptoChainStep {
  id: string;
  label: string;
  value: string;
  icon: string;
  color: string;
  detail: Record<string, string>;
}
