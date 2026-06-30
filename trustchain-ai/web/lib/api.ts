// API client for TrustChain AI backend

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Jobs
  createJob: (data: { topic: string; description: string; priority: string }) =>
    request('/api/jobs', { method: 'POST', body: JSON.stringify(data) }),

  listJobs: () => request<{ id: string; topic: string; status: string; created_at: string }[]>('/api/jobs'),

  getJob: (id: string) => request<import('./types').Job>(`/api/jobs/${id}`),

  executeJob: (id: string) =>
    request(`/api/jobs/${id}/execute`, { method: 'POST' }),

  getStats: () => request<import('./types').DashboardStats>('/api/jobs/stats/summary'),

  // Audit
  getAuditLogs: (params?: { job_id?: string; limit?: number; status?: string; agent?: string }) => {
    const q = new URLSearchParams();
    if (params?.job_id) q.set('job_id', params.job_id);
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.status) q.set('status', params.status);
    if (params?.agent) q.set('agent', params.agent);
    return request<{ total: number; logs: import('./types').AuditLog[] }>(`/api/audit?${q}`);
  },

  exportAuditLogs: (job_id?: string) => {
    const url = `${API_BASE}/api/audit/export${job_id ? `?job_id=${job_id}` : ''}`;
    window.open(url, '_blank');
  },

  // Approvals
  getPendingApprovals: (job_id?: string) =>
    request<import('./types').ApprovalRequest[]>(`/api/approvals${job_id ? `?job_id=${job_id}` : ''}` ),

  approveAction: (id: string) =>
    request(`/api/approvals/${id}/approve`, {
      method: 'POST', body: JSON.stringify({ approved_by: 'admin' }),
    }),

  rejectAction: (id: string) =>
    request(`/api/approvals/${id}/reject`, {
      method: 'POST', body: JSON.stringify({ rejected_by: 'admin', reason: 'Rejected by admin' }),
    }),

  getArmorIQStatus: () => request('/api/approvals/armoriq/status'),
};

export function createWebSocket(jobId: string): WebSocket {
  const wsBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000')
    .replace('http://', 'ws://')
    .replace('https://', 'wss://');
  return new WebSocket(`${wsBase}/ws/${jobId}`);
}
