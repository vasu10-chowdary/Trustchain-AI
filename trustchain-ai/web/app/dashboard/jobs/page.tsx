'use client';
import { useState, useEffect } from 'react';
import Topbar from '@/components/layout/Topbar';
import { api } from '@/lib/api';
import type { Job } from '@/lib/types';
import {
  Plus, Play, Loader2, Clock, Shield,
  AlertTriangle, CheckCircle2, Bot, X, ChevronRight, Eye
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const STATUS_STYLE: Record<string, string> = {
  pending: 'status-pending',
  planning: 'status-running',
  running: 'status-running',
  blocked: 'status-blocked',
  completed: 'status-success',
  failed: 'status-blocked',
};

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  planning: 'Planning...',
  running: 'Running',
  blocked: '⚠️ Blocked',
  completed: '✅ Done',
  failed: '❌ Failed',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  critical: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function JobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('high');
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const load = async () => {
    try {
      const j = await api.listJobs();
      setJobs(j as Job[]);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => {
    load();
    const i = setInterval(load, 3000);
    return () => clearInterval(i);
  }, []);

  const handleCreate = async () => {
    if (!topic.trim()) return;
    setCreating(true);
    try {
      const j = await api.createJob({ topic, description, priority }) as { id: string };
      await api.executeJob(j.id);
      setTopic(''); setDescription(''); setShowCreate(false);
      showToast('🚀 Pipeline launched! Redirecting to live view...');
      setTimeout(() => router.push('/dashboard/agents'), 1200);
    } catch (e) {
      console.error(e);
      showToast('❌ Failed to launch pipeline. Is the backend running?');
    }
    finally { setCreating(false); }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Topbar title="Research Jobs" subtitle="All pipeline executions with ArmorIQ enforcement" />

      {/* Toast notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-[100] bg-indigo-600 text-white px-5 py-3 rounded-xl shadow-xl text-sm font-medium animate-fade-in">
          {toast}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-sm">{jobs.length} total job{jobs.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> New Research Job
          </button>
        </div>

        {/* Create modal */}
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="glass-hi rounded-2xl p-6 w-full max-w-lg border border-indigo-500/30 shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-grotesk font-bold text-white text-lg">🚀 Start New Research Pipeline</h2>
                <button onClick={() => setShowCreate(false)} className="text-slate-500 hover:text-white transition w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 font-semibold tracking-wider uppercase mb-2 block">
                    What should the AI research? *
                  </label>
                  <input
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleCreate()}
                    placeholder="e.g. AI trends in Healthcare 2025"
                    autoFocus
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-semibold tracking-wider uppercase mb-2 block">Extra context (optional)</label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Add any extra context for the research agents..."
                    rows={2}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition resize-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-semibold tracking-wider uppercase mb-2 block">Priority</label>
                  <div className="flex gap-2">
                    {['low', 'medium', 'high', 'critical'].map(p => (
                      <button key={p} onClick={() => setPriority(p)}
                        className={`flex-1 py-2 rounded-lg border text-xs font-semibold capitalize transition ${priority === p ? PRIORITY_COLORS[p] : 'bg-white/[0.03] border-white/[0.06] text-slate-500 hover:text-slate-300'}`}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-indigo-500/[0.08] border border-indigo-500/20">
                  <div className="flex items-center gap-2 text-xs text-indigo-300">
                    <Shield className="w-3.5 h-3.5" />
                    ArmorIQ will automatically secure every agent action with cryptographic tokens.
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleCreate}
                    disabled={creating || !topic.trim()}
                    className="btn-primary flex-1 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    {creating ? 'Launching pipeline...' : 'Launch Pipeline'}
                  </button>
                  <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Jobs list */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
            <span className="ml-3 text-slate-500 text-sm">Loading jobs...</span>
          </div>
        ) : jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-600 glass-card border border-white/[0.06]">
            <Bot className="w-14 h-14 mb-4 opacity-30" />
            <p className="text-base font-medium text-slate-400">No research jobs yet</p>
            <p className="text-sm mt-1 mb-5">Start your first AI research pipeline below</p>
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> Create First Job
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map(job => (
              <div key={job.id} className="glass-card border border-white/[0.08] p-4 hover:border-white/[0.15] transition-all">
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="w-5 h-5 text-indigo-400" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white text-sm truncate">{job.topic}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold capitalize ${PRIORITY_COLORS[job.priority] || 'bg-slate-500/20 text-slate-400 border-slate-500/30'}`}>
                        {job.priority}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                      <span className={STATUS_STYLE[job.status] || 'status-idle'}>
                        {job.status === 'running' && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />}
                        {STATUS_LABEL[job.status] || job.status}
                      </span>
                      {job.blocked_actions > 0 && (
                        <span className="flex items-center gap-1 text-xs text-red-400">
                          <AlertTriangle className="w-3 h-3" />
                          {job.blocked_actions} blocked
                        </span>
                      )}
                      {job.status === 'completed' && (
                        <span className="flex items-center gap-1 text-xs text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          Security score: {job.security_score}%
                        </span>
                      )}
                      <span className="text-xs text-slate-600">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {new Date(job.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* View button */}
                  <Link
                    href="/dashboard/agents"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition text-xs font-semibold flex-shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Live
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
