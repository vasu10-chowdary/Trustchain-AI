'use client';
import Topbar from '@/components/layout/Topbar';
import { Shield, Key, FileCode, CheckCircle2, Search, Link2, Copy, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ChainViewer from '@/components/ui/ChainViewer';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import type { Job } from '@/lib/types';

const AGENT_SCOPES: Record<string, string[]> = {
  planner:  ['plan:create', 'plan:delegate', 'read:request'],
  research: ['web:search', 'web:read', 'file:read'],
  analysis: ['data:analyze', 'data:summarize', 'file:read'],
  report:   ['report:generate', 'report:format', 'file:write'],
};

const AGENT_COLORS: Record<string, { color: string; bg: string; border: string }> = {
  planner:  { color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/30' },
  research: { color: 'text-cyan-400',   bg: 'bg-cyan-500/10',   border: 'border-cyan-500/30'   },
  analysis: { color: 'text-emerald-400',bg: 'bg-emerald-500/10',border: 'border-emerald-500/30'},
  report:   { color: 'text-amber-400',  bg: 'bg-amber-500/10',  border: 'border-amber-500/30'  },
};

function JwtInspector({ job }: { job: Job | null }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const delegations = job?.delegations ?? {};
  const agents = Object.keys(delegations).filter(a => AGENT_SCOPES[a]);

  const copyToken = (agent: string, token: string) => {
    navigator.clipboard.writeText(token).then(() => {
      setCopied(agent);
      setTimeout(() => setCopied(null), 1500);
    });
  };

  if (!job || agents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-slate-600 text-sm gap-2">
        <Shield className="w-10 h-10 opacity-20" />
        <p>Run a pipeline to see live JWT tokens here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {agents.map((agent, idx) => {
        const d = delegations[agent] as Record<string, unknown>;
        const token = d?.token as string ?? '';
        const scopes = (d?.scopes as string[]) ?? AGENT_SCOPES[agent] ?? [];
        const issuedAt = d?.issued_at as string;
        const expiresAt = d?.expires_at as string;
        const tokenId = d?.token_id as string;
        const c = AGENT_COLORS[agent] ?? { color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/30' };
        const isOpen = expanded === agent;

        // Parse JWT header+payload (no verify needed for display)
        let payload: Record<string, unknown> = {};
        try {
          const parts = token.split('.');
          if (parts.length === 3) {
            payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
          }
        } catch {}

        return (
          <motion.div
            key={agent}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.07 }}
            className={`border ${c.border} rounded-xl overflow-hidden`}
            style={{ background: 'rgba(10,15,30,0.6)' }}
          >
            {/* Header row */}
            <button
              onClick={() => setExpanded(isOpen ? null : agent)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] transition text-left"
            >
              <div className={`w-7 h-7 rounded-lg ${c.bg} flex items-center justify-center flex-shrink-0`}>
                <Key className={`w-3.5 h-3.5 ${c.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white capitalize">{agent}</span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${c.bg} ${c.color} ${c.border} border`}>
                    ACTIVE
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono truncate">{token.slice(0, 40)}...</div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={e => { e.stopPropagation(); copyToken(agent, token); }}
                  className="p-1.5 rounded-lg hover:bg-white/[0.06] transition"
                  title="Copy token"
                >
                  <Copy className={`w-3 h-3 ${copied === agent ? 'text-emerald-400' : 'text-slate-500'}`} />
                </button>
                {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-slate-500" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
              </div>
            </button>

            {/* Expanded details */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-white/[0.06] overflow-hidden"
                >
                  <div className="p-4 space-y-4">
                    {/* Scopes */}
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-2">Authorized Scopes</div>
                      <div className="flex flex-wrap gap-1.5">
                        {scopes.map(s => (
                          <span key={s} className={`px-2 py-0.5 rounded-lg text-[10px] font-mono ${c.bg} ${c.color} ${c.border} border`}>
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* JWT payload */}
                    {Object.keys(payload).length > 0 && (
                      <div>
                        <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-2">Decoded JWT Payload</div>
                        <pre className="text-[10px] text-slate-300 bg-black/40 border border-white/[0.05] rounded-lg p-3 overflow-x-auto font-mono leading-relaxed">
                          {JSON.stringify({
                            sub: payload.sub,
                            iss: payload.iss,
                            scope: payload.scope,
                            jti: (payload.jti as string)?.slice(0, 12) + '...',
                            iat: new Date((payload.iat as number) * 1000).toISOString(),
                            exp: new Date((payload.exp as number) * 1000).toISOString(),
                          }, null, 2)}
                        </pre>
                      </div>
                    )}

                    {/* Meta */}
                    <div className="grid grid-cols-2 gap-3 text-[10px]">
                      {tokenId && (
                        <div className="bg-white/[0.02] rounded-lg p-2">
                          <div className="text-slate-500 mb-0.5">Token ID</div>
                          <div className="text-slate-300 font-mono truncate">{tokenId.slice(0, 16)}...</div>
                        </div>
                      )}
                      {issuedAt && (
                        <div className="bg-white/[0.02] rounded-lg p-2">
                          <div className="text-slate-500 mb-0.5">Issued At</div>
                          <div className="text-slate-300">{new Date(issuedAt).toLocaleTimeString()}</div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function ArmorIQPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const j = await api.listJobs() as Job[];
        const completed = j.filter(x => x.status === 'completed');
        setJobs(completed);
        if (completed.length > 0) {
          setSelectedJobId(completed[0].id);
        }
      } catch {} finally {
        setLoading(false);
      }
    };
    load();
    const iv = setInterval(load, 5000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;
    api.getJob(selectedJobId).then(setSelectedJob).catch(() => {});
  }, [selectedJobId]);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Topbar title="ArmorIQ Verification" subtitle="Cryptographic enforcement engine for multi-agent delegation" />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* Hero banner */}
        <div className="glass-card border border-indigo-500/20 p-6 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-noise opacity-50" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[100px] rounded-full" />
          
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0 relative z-10 neon-glow">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1 relative z-10">
            <h1 className="font-grotesk font-bold text-2xl text-white mb-2">ArmorIQ Security Fabric is <span className="text-emerald-400">ACTIVE</span></h1>
            <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
              Every agent action in TrustChain AI is cryptographically verified. The Planner agent issues JWT-signed delegation tokens that are evaluated by ArmorIQ before any tool execution. Actions outside the delegated scope are strictly blocked.
            </p>
          </div>
        </div>

        <div className="grid xl:grid-cols-2 gap-6">
          
          {/* Left: Chain Viewer */}
          <div className="space-y-4">
            <div className="glass-card border border-white/[0.08] p-5">
              <div className="flex items-center gap-2 mb-1">
                <Link2 className="w-4 h-4 text-indigo-400" />
                <h2 className="font-semibold text-white">Cryptographic Verification Chain</h2>
              </div>
              <p className="text-xs text-slate-500 mb-6">Trace the cryptographic lineage of an action from user intent to execution.</p>
              
              <ChainViewer />
            </div>

            {/* Architecture */}
            <div className="glass-card border border-white/[0.08] p-5">
              <div className="flex items-center gap-2 mb-4">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <h2 className="font-semibold text-white">Security Architecture</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: <Key className="w-3.5 h-3.5 text-cyan-400" />, title: '1. Token Issuance', body: 'Planner creates a plan, hashes it, and requests a JWT from ArmorIQ with strict scopes.' },
                  { icon: <Shield className="w-3.5 h-3.5 text-amber-400" />, title: '2. Scope Evaluation', body: 'Sub-agent attempts an action. ArmorIQ intercepts, decodes the JWT, and verifies the scope.' },
                  { icon: <Search className="w-3.5 h-3.5 text-red-400" />, title: '3. Blocking & Approval', body: 'If action is outside scope (e.g. db:delete), it is instantly blocked. Human approval is required.' },
                  { icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />, title: '4. Immutable Audit', body: 'Every evaluation is logged and signed with HMAC-SHA256, creating a tamper-proof trail.' },
                ].map(item => (
                  <div key={item.title} className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      {item.icon}
                      <span className="text-xs font-semibold text-white">{item.title}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: LIVE JWT Token Inspector */}
          <div className="space-y-4">
            <div className="glass-card border border-white/[0.08] p-5">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-400" />
                  <h2 className="font-semibold text-white">Live JWT Token Inspector</h2>
                  <span className="flex items-center gap-1 text-[9px] text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />LIVE
                  </span>
                </div>
                {jobs.length > 1 && (
                  <select
                    value={selectedJobId}
                    onChange={e => setSelectedJobId(e.target.value)}
                    className="text-[10px] bg-white/[0.04] border border-white/10 rounded-lg px-2 py-1 text-slate-300 outline-none"
                  >
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>{j.topic?.slice(0, 30) ?? j.id.slice(0, 8)}</option>
                    ))}
                  </select>
                )}
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Real JWT tokens issued by ArmorIQ for the last completed pipeline. Click any token to decode and inspect its scope.
              </p>
              {loading ? (
                <div className="text-center py-8 text-slate-600 text-xs">Loading tokens...</div>
              ) : (
                <JwtInspector job={selectedJob} />
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
