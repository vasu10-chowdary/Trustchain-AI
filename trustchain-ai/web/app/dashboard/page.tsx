'use client';
import { useState, useEffect } from 'react';
import Topbar from '@/components/layout/Topbar';
import StatsCard from '@/components/dashboard/StatsCard';
import ThreatLevelMeter from '@/components/dashboard/ThreatLevelMeter';
import GlobalThreatMap from '@/components/dashboard/GlobalThreatMap';
import SecurityTickerBanner from '@/components/dashboard/SecurityTickerBanner';
import {
  Bot, CheckCircle2, ShieldX, Clock, GitBranch, Shield,
  Plus, Play, Loader2, ChevronRight, AlertTriangle, TrendingUp, Zap, Activity
} from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { DashboardStats, Job, AuditLog } from '@/lib/types';
import { DEMO_STATS } from '@/lib/demo-data';
import { motion } from 'framer-motion';

const STATUS_COLORS: Record<string, string> = {
  pending: 'status-pending',
  planning: 'status-running',
  running: 'status-running',
  blocked: 'status-blocked',
  completed: 'status-success',
  failed: 'status-blocked',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'text-slate-400',
  medium: 'text-amber-400',
  high: 'text-orange-400',
  critical: 'text-red-400',
};

// Mini sparkline chart for activity visualization
function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data, 1);
  const points = data.map((v, i) => `${(i / (data.length - 1)) * 100},${100 - (v / max) * 100}`).join(' ');
  return (
    <svg viewBox="0 0 100 40" className="w-16 h-8" preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.7}
      />
    </svg>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>(DEMO_STATS);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [topic, setTopic] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, j] = await Promise.all([api.getStats(), api.listJobs()]);
        setStats(s as DashboardStats);
        setJobs(j as Job[]);
      } catch {
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    const loadAudit = async () => {
      try {
        const res = await api.getAuditLogs({ limit: 8 });
        setAuditLogs(res.logs ?? []);
      } catch {}
    };
    load();
    loadAudit();
    const interval = setInterval(load, 5000);
    const auditInterval = setInterval(loadAudit, 3000);
    return () => { clearInterval(interval); clearInterval(auditInterval); };
  }, []);

  const handleCreate = async () => {
    if (!topic.trim()) return;
    setCreating(true);
    try {
      const job = await api.createJob({ topic, description: '', priority: 'high' }) as { id: string };
      await api.executeJob(job.id);
      setTopic('');
      setShowCreate(false);
      const [s, j] = await Promise.all([api.getStats(), api.listJobs()]);
      setStats(s as DashboardStats);
      setJobs(j as Job[]);
    } catch (e) {
      console.error(e);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Topbar
        title="Security Dashboard"
        subtitle="TrustChain AI · Secure Multi-Agent Research Pipeline · ArmorIQ Enforced"
      />

      {/* ── Scrolling security ticker ── */}
      <SecurityTickerBanner />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatsCard title="Running Agents" value={stats.running_agents} icon={Bot}
            color="text-blue-400" bg="bg-blue-500/10" border="border-blue-500/20"
            change="+2 this session" changeType="up" />
          <StatsCard title="Completed Tasks" value={stats.completed_tasks} icon={CheckCircle2}
            color="text-emerald-400" bg="bg-emerald-500/10" border="border-emerald-500/20"
            change="All verified" changeType="neutral" />
          <StatsCard title="Blocked Actions" value={stats.blocked_actions} icon={ShieldX}
            color="text-red-400" bg="bg-red-500/10" border="border-red-500/20"
            change="ArmorIQ enforced" changeType="neutral" />
          <StatsCard title="Pending Approvals" value={stats.pending_approvals} icon={Clock}
            color="text-amber-400" bg="bg-amber-500/10" border="border-amber-500/20"
            sub="Awaiting admin" />
          <StatsCard title="Delegations" value={stats.delegations} icon={GitBranch}
            color="text-violet-400" bg="bg-violet-500/10" border="border-violet-500/20"
            change="JWT signed" changeType="neutral" />
          <StatsCard title="Security Score" value={`${stats.security_score}%`} icon={Shield}
            color="text-cyan-400" bg="bg-cyan-500/10" border="border-cyan-500/20"
            change="Enterprise grade" changeType="neutral" />
        </div>

        {/* Extended metrics row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              label: 'Verification Rate', value: `${stats.verification_rate ?? 98}%`,
              detail: 'Tokens cryptographically verified', icon: <Shield className="w-4 h-4" />,
              color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20',
              spark: [96, 97, 98, 97, 98, 98, 98], sparkColor: '#6366f1',
            },
            {
              label: 'Avg Execution Time', value: `${((stats.avg_execution_time_ms ?? 2340) / 1000).toFixed(1)}s`,
              detail: 'Mean pipeline duration', icon: <Activity className="w-4 h-4" />,
              color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20',
              spark: [3.1, 2.8, 2.6, 2.5, 2.4, 2.3, 2.3], sparkColor: '#3b82f6',
            },
            {
              label: 'Trust Score', value: `${stats.trust_score ?? 97}%`,
              detail: 'Composite agent trust rating', icon: <TrendingUp className="w-4 h-4" />,
              color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20',
              spark: [94, 95, 96, 97, 97, 97, 97], sparkColor: '#10b981',
            },
          ].map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`glass-card border ${m.border} p-4 flex items-center gap-4`}
            >
              <div className={`w-9 h-9 rounded-xl ${m.bg} flex items-center justify-center flex-shrink-0 ${m.color}`}>
                {m.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`font-grotesk font-bold text-2xl ${m.color}`}>{m.value}</div>
                <div className="text-xs text-slate-500">{m.label}</div>
              </div>
              <MiniSparkline data={m.spark} color={m.sparkColor} />
            </motion.div>
          ))}
        </div>

        {/* Action banner */}
        <div className="glass-card border border-white/[0.08] p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex-1">
            <h2 className="font-grotesk font-bold text-white text-lg mb-1">New Research Pipeline</h2>
            <p className="text-slate-400 text-sm">
              Securely orchestrated with ArmorIQ · Every agent action cryptographically authorized
            </p>
          </div>
          <button onClick={() => setShowCreate(!showCreate)} className="btn-primary flex-shrink-0">
            <Plus className="w-4 h-4" /> New Research Job
          </button>
        </div>

        {/* Inline create form */}
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="glass-card border border-indigo-500/30 p-6 space-y-4"
          >
            <h3 className="font-semibold text-white">Create Research Job</h3>
            <div>
              <label className="text-xs text-slate-400 font-semibold tracking-wider uppercase mb-2 block">
                Research Topic
              </label>
              <input
                value={topic}
                onChange={e => setTopic(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
                placeholder="e.g. AI trends in Healthcare 2025"
                className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition"
              />
            </div>
            <div className="flex gap-3">
              <button onClick={handleCreate} disabled={creating || !topic.trim()} className="btn-primary disabled:opacity-50">
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                {creating ? 'Launching...' : 'Launch Pipeline'}
              </button>
              <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            </div>
          </motion.div>
        )}

        {/* ── Threat Level Meter + Global Threat Map ── */}
        <div className="grid xl:grid-cols-3 gap-5">
          <ThreatLevelMeter
            blockedActions={stats.blocked_actions}
            securityScore={stats.security_score}
          />
          <div className="xl:col-span-2">
            <GlobalThreatMap />
          </div>
        </div>

        <div className="grid xl:grid-cols-3 gap-6">
          {/* Jobs table */}
          <div className="xl:col-span-2 glass-card border border-white/[0.08]">
            <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
              <div>
                <h2 className="font-semibold text-white">Research Jobs</h2>
                <p className="text-xs text-slate-500 mt-0.5">All pipeline executions with ArmorIQ enforcement</p>
              </div>
              <Link href="/dashboard/jobs" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                View all <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
              </div>
            ) : jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-600">
                <Bot className="w-12 h-12 mb-4 opacity-30" />
                <p className="text-sm">No research jobs yet.</p>
                <p className="text-xs mt-1">Create one above to start the secure pipeline.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/[0.04]">
                      {['Topic', 'Priority', 'Status', 'Security', 'Blocked', 'Created', ''].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 tracking-wider uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {jobs.slice(0, 8).map(job => (
                      <tr key={job.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="px-5 py-4">
                          <div className="text-sm font-medium text-white max-w-xs truncate">{job.topic}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{job.id.slice(0, 8)}...</div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-semibold uppercase ${PRIORITY_COLORS[job.priority] || 'text-slate-400'}`}>
                            {job.priority}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={STATUS_COLORS[job.status] || 'status-idle'}>
                            {job.status === 'running' && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />}
                            {job.status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                              <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-500" style={{ width: `${job.security_score}%` }} />
                            </div>
                            <span className="text-xs text-slate-400">{job.security_score}%</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {job.blocked_actions > 0 ? (
                            <span className="flex items-center gap-1 text-xs text-red-400">
                              <AlertTriangle className="w-3 h-3" />{job.blocked_actions}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-600">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-500">
                          {new Date(job.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-4">
                          <Link href={`/dashboard/agents?job=${job.id}`}
                            className="text-xs text-indigo-400 hover:text-indigo-300 opacity-0 group-hover:opacity-100 transition flex items-center gap-1">
                            View <ChevronRight className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ArmorIQ activity feed — LIVE */}
          <div className="glass-card border border-white/[0.08] p-5">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-4 h-4 text-indigo-400" />
              <h2 className="font-semibold text-white text-sm">ArmorIQ Activity Feed</h2>
              <span className="ml-auto flex items-center gap-1.5 text-[10px] text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />LIVE
              </span>
            </div>
            <div className="space-y-1.5">
              {auditLogs.length > 0 ? auditLogs.slice(0, 8).map((log, i) => (
                <motion.div
                  key={log.id ?? i}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-white/[0.03] transition"
                >
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    log.status === 'blocked' || log.status === 'pending_approval' ? 'bg-red-400' :
                    log.status === 'success' ? 'bg-emerald-400' : 'bg-amber-400'
                  }`} />
                  <span className="text-xs text-slate-600 w-16 flex-shrink-0 truncate">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span className="text-xs font-medium text-slate-300 w-14 flex-shrink-0 truncate capitalize">{log.agent}</span>
                  <span className="font-mono text-[10px] text-indigo-300 flex-shrink-0 truncate max-w-[80px]">{log.action}</span>
                  <span className={`text-[9px] ml-auto font-bold flex-shrink-0 ${
                    log.status === 'blocked' ? 'text-red-400' :
                    log.status === 'pending_approval' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {log.status === 'blocked' ? 'BLOCKED' :
                     log.status === 'pending_approval' ? 'PENDING' : 'OK'}
                  </span>
                </motion.div>
              )) : (
                // Fallback demo feed
                [
                  { time: '--:--', agent: 'armoriq', action: 'system:init', status: 'success' },
                  { time: '--:--', agent: 'planner', action: 'capture_plan', status: 'success' },
                  { time: '--:--', agent: 'research', action: 'web:search', status: 'success' },
                ].map((e, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-white/[0.03] transition">
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-emerald-400" />
                    <span className="text-xs text-slate-600 w-16 flex-shrink-0">{e.time}</span>
                    <span className="text-xs font-medium text-slate-300 w-14 flex-shrink-0">{e.agent}</span>
                    <span className="font-mono text-[10px] text-indigo-300 flex-shrink-0 truncate max-w-[80px]">{e.action}</span>
                    <span className="text-[9px] ml-auto font-bold text-emerald-400">OK</span>
                  </motion.div>
                ))
              )}
            </div>

            {/* Quick links */}
            <div className="mt-4 pt-3 border-t border-white/[0.06] space-y-1.5">
              {[
                { href: '/dashboard/agents', label: 'Live Agent Pipeline', icon: <Zap className="w-3 h-3" /> },
                { href: '/dashboard/permissions', label: 'Permission Manager', icon: <Shield className="w-3 h-3" /> },
                { href: '/dashboard/audit', label: 'Audit Logs', icon: <Activity className="w-3 h-3" /> },
              ].map(link => (
                <Link key={link.href} href={link.href}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/[0.04] transition">
                  {link.icon}
                  {link.label}
                  <ChevronRight className="w-3 h-3 ml-auto" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
