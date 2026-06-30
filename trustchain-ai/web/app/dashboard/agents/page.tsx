'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const playThreatAlert = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContext) {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    }
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance("Warning. Unauthorized action blocked by Armor I Q.");
      utterance.pitch = 0.8;
      utterance.rate = 1.1;
      utterance.volume = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  } catch (e) {
    console.error("Audio failed", e);
  }
};
import Topbar from '@/components/layout/Topbar';
import { api, createWebSocket } from '@/lib/api';
import type { Job, Agent, ApprovalRequest, WSMessage, TimelineEvent } from '@/lib/types';
import DelegationGraph from '@/components/agents/DelegationGraph';
import ExecutionTimeline from '@/components/agents/ExecutionTimeline';
import ThinkingPanel from '@/components/agents/ThinkingPanel';
import ReplayControls from '@/components/agents/ReplayControls';
import ApprovalDialog from '@/components/agents/ApprovalDialog';
import TrustScoreGauge from '@/components/ui/TrustScoreGauge';
import ResearchOutput from '@/components/research/ResearchOutput';
import { toast } from '@/components/ui/toast';
import {
  Play, Loader2, Shield, RefreshCw, ChevronRight, Lock,
  GitBranch, Zap, Bot, Activity
} from 'lucide-react';
import { DEMO_TRUST_SCORES, DEMO_TIMELINE_EVENTS } from '@/lib/demo-data';
import Link from 'next/link';

const AGENT_ORDER = ['planner', 'research', 'analysis', 'report'];

const TRUST_DEFAULTS: Record<string, number> = {
  planner: 99, research: 94, analysis: 100, report: 98,
};

export default function AgentsPage() {
  const [topic, setTopic] = useState('AI trends in Healthcare 2025');
  const [job, setJob] = useState<Job | null>(null);
  const [running, setRunning] = useState(false);
  const [approval, setApproval] = useState<ApprovalRequest | null>(null);
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [terminalVisible, setTerminalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'graph' | 'timeline' | 'thinking' | 'output'>('graph');
  const [activeAgent, setActiveAgent] = useState<string | undefined>(undefined);
  // Replay state
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayStep, setReplayStep] = useState(0);
  const [replayEvents, setReplayEvents] = useState<TimelineEvent[]>([]);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [threatAlert, setThreatAlert] = useState(false);
  const replayIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addTimelineEvent = useCallback((event: Omit<TimelineEvent, 'id'>) => {
    const e: TimelineEvent = { ...event, id: Math.random().toString(36).slice(2) };
    setTimelineEvents(prev => [...prev, e]);
  }, []);

  const startDemo = async () => {
    setRunning(true);
    setApproval(null);
    setTimelineEvents([]);
    setJob(null);
    setIsReplaying(false);
    setActiveTab('graph');
    if (wsRef.current) wsRef.current.close();
    if (pollRef.current) clearInterval(pollRef.current);

    try {
      addTimelineEvent({
        type: 'plan_captured', agent: 'planner',
        timestamp: new Date().toISOString(),
        message: 'Execution plan captured',
        detail: 'SHA-256 intent hash computed, policy bound to ArmorIQ',
        status: 'info',
      });

      toast({ type: 'info', title: 'Pipeline Starting', message: 'Creating research job and initializing agents...' });

      const created = await api.createJob({ topic, description: '', priority: 'high' }) as { id: string };
      const newJob = await api.getJob(created.id);
      setJob(newJob);

      addTimelineEvent({
        type: 'delegation_created', agent: 'planner',
        timestamp: new Date().toISOString(),
        message: 'JWT delegation tokens issued',
        detail: 'Scoped tokens dispatched to all sub-agents',
        status: 'success',
      });

      toast({ type: 'success', title: 'Job Created', message: `Pipeline ID: ${created.id.slice(0, 8)}...` });

      const ws = createWebSocket(created.id);
      wsRef.current = ws;

      ws.onmessage = async (e) => {
        try {
          // Format raw message for terminal
          const rawString = typeof e.data === 'string' ? e.data : JSON.stringify(e.data);
          const formattedLog = `[${new Date().toISOString()}] RECV <<< ${rawString}`;
          setTerminalLogs(prev => [...prev, formattedLog].slice(-100)); // keep last 100

          const msg: WSMessage = JSON.parse(e.data);

          if (msg.type === 'agent_update') {
            const d = msg.data as Record<string, unknown>;
            setActiveAgent(d.agent as string);
            setJob(prev => {
              if (!prev) return prev;
              const agents = [...(prev.agents || [])];
              const idx = agents.findIndex(a => a.name === d.agent);
              if (idx >= 0) {
                agents[idx] = { ...agents[idx], status: d.status as string, current_action: d.action as string } as Agent;
              }
              return { ...prev, agents };
            });

            if (d.status === 'running') {
              addTimelineEvent({
                type: 'agent_started', agent: d.agent as string,
                action: d.action as string,
                timestamp: new Date().toISOString(),
                message: `${d.agent} Agent started`,
                detail: String(d.action || ''),
                status: 'info',
              });
            }
            if (d.status === 'completed') {
              addTimelineEvent({
                type: 'agent_completed', agent: d.agent as string,
                timestamp: new Date().toISOString(),
                message: `${d.agent} Agent completed`,
                status: 'success',
              });
              toast({ type: 'success', title: `${String(d.agent)} Agent Done`, message: 'Task completed successfully' });
            }
          }

          if (msg.type === 'approval_required') {
            const d = msg.data as Record<string, unknown>;
            setApproval({
              id: d.approval_id as string,
              agent: d.agent as string,
              action: d.action as string,
              reason: d.reason as string,
              policy: d.policy as string,
              risk_score: d.risk_score as number,
              current_scope: ['web:search', 'web:read', 'file:read'],
            });
            playThreatAlert();
            // 🔴 Threat intercept flash
            setThreatAlert(true);
            setTimeout(() => setThreatAlert(false), 2000);
            addTimelineEvent({
              type: 'action_blocked',
              agent: d.agent as string,
              timestamp: new Date().toISOString(),
              message: `ArmorIQ BLOCKED: ${d.action}`,
              detail: d.reason as string,
              status: 'error',
            });
            addTimelineEvent({
              type: 'approval_requested',
              timestamp: new Date().toISOString(),
              message: 'Human approval requested',
              detail: 'Pipeline paused — admin intervention required',
              status: 'pending',
            });
            toast({ type: 'blocked', title: 'Action Blocked!', message: `ArmorIQ blocked ${raw.action} — approval required` });
            setActiveTab('timeline');
          }

          if (msg.type === 'completed') {
            setRunning(false);
            addTimelineEvent({
              type: 'pipeline_completed',
              timestamp: new Date().toISOString(),
              message: 'Pipeline completed successfully',
              detail: 'All actions audited and cryptographically signed',
              status: 'success',
            });
            toast({ type: 'approved', title: 'Pipeline Complete!', message: 'Research report is ready — view it now!' });
            setIsReplaying(true);
            setActiveTab('output');
            // Refresh job to get the result
            try {
              const freshJob = await api.getJob(created.id);
              setJob(freshJob);
            } catch {}
          }

          if (msg.type === 'job_update') {
            const d = msg.data as Record<string, unknown>;
            if (d.status === 'completed') {
              setRunning(false);
              setActiveTab('output');
            }
          }
        } catch {}
      };

      ws.onerror = () => ws.close();

      await api.executeJob(created.id);

      pollRef.current = setInterval(async () => {
        try {
          const j = await api.getJob(created.id);
          setJob(j);
          if (j.status === 'completed' || j.status === 'failed') {
            clearInterval(pollRef.current!);
            setRunning(false);
            if (j.status === 'completed') {
              setIsReplaying(true);
              setActiveTab('output');
            }
          }
        } catch {}
      }, 2000);

    } catch {
      setRunning(false);
      toast({ type: 'error', title: 'Connection Failed', message: 'Make sure the backend is running on port 8000' });
    }
  };

  const handleApprove = async () => {
    if (!approval) return;
    setIsApproving(true);
    try {
      await api.approveAction(approval.id);
      setApproval(null);
      addTimelineEvent({
        type: 'action_approved',
        timestamp: new Date().toISOString(),
        message: 'Action approved by admin — pipeline resuming',
        status: 'success',
      });
      toast({ type: 'approved', title: 'Approved!', message: 'Pipeline is resuming with authorized scope' });
    } catch {
      toast({ type: 'error', title: 'Approval Failed', message: 'Please try again' });
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    if (!approval) return;
    setIsRejecting(true);
    try {
      await api.rejectAction(approval.id);
      setApproval(null);
      addTimelineEvent({
        type: 'action_rejected',
        timestamp: new Date().toISOString(),
        message: 'Action rejected by admin — pipeline continuing safely',
        status: 'success',
      });
      toast({ type: 'info', title: 'Action Rejected', message: 'Pipeline will continue without the blocked action' });
    } catch {
      toast({ type: 'error', title: 'Rejection Failed', message: 'Please try again' });
    } finally {
      setIsRejecting(false);
    }
  };

  // Replay logic
  const startReplay = useCallback(() => {
    const events = timelineEvents.length > 0 ? timelineEvents : DEMO_TIMELINE_EVENTS;
    setReplayEvents([]);
    setReplayStep(0);
    setReplayPlaying(true);
    let step = 0;
    replayIntervalRef.current = setInterval(() => {
      step++;
      setReplayStep(step);
      setReplayEvents(events.slice(0, step));
      if (step >= events.length) {
        clearInterval(replayIntervalRef.current!);
        setReplayPlaying(false);
      }
    }, 200);
  }, [timelineEvents]);

  const pauseReplay = () => {
    clearInterval(replayIntervalRef.current!);
    setReplayPlaying(false);
  };

  const resetReplay = () => {
    clearInterval(replayIntervalRef.current!);
    setReplayPlaying(false);
    setReplayStep(0);
    setReplayEvents([]);
  };

  const agents = AGENT_ORDER.map(name => job?.agents?.find(a => a.name === name)).filter(Boolean) as Agent[];
  const displayTimeline = isReplaying ? replayEvents : timelineEvents;
  const totalReplaySteps = (timelineEvents.length > 0 ? timelineEvents : DEMO_TIMELINE_EVENTS).length;

  return (
    <>
    <div className="flex flex-col flex-1 min-h-0">
      <Topbar
        title="Live Agent Pipeline"
        subtitle="Secure multi-agent orchestration with ArmorIQ cryptographic enforcement"
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-5">

        {/* ── Control bar ── */}
        <div className="glass-card border border-white/[0.08] p-5">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex items-center gap-2 flex-1">
              <Zap className="w-4 h-4 text-indigo-400 flex-shrink-0" />
              <input
                value={topic}
                onChange={e => setTopic(e.target.value)}
                disabled={running}
                placeholder="Research topic..."
                className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50 disabled:opacity-50 transition"
              />
            </div>
            <button
              onClick={startDemo}
              disabled={running || !topic.trim()}
              className="btn-primary flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {running ? 'Pipeline Running...' : '▶ Run Live Demo'}
            </button>
            {job && (
              <div className="flex items-center gap-2">
                <Link href="/dashboard/audit" className="btn-secondary flex-shrink-0 text-xs">
                  <Shield className="w-3.5 h-3.5" /> Audit Logs
                </Link>
                <button
                  onClick={() => setTerminalVisible(!terminalVisible)}
                  className={`flex-shrink-0 text-xs px-3 py-2 rounded-xl border transition ${
                    terminalVisible
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5 inline-block mr-1" />
                  Console
                </button>
              </div>
            )}
          </div>
          {/* One-click demo topics */}
          {!running && (
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-[10px] text-slate-600 uppercase tracking-wider self-center">Quick topics:</span>
              {[
                'AI Safety in Autonomous Systems',
                'Quantum Computing Breakthroughs 2025',
                'Climate Tech & Carbon Capture',
                'Blockchain in Healthcare',
              ].map(t => (
                <button
                  key={t}
                  onClick={() => setTopic(t)}
                  className="px-2.5 py-1 rounded-lg text-[10px] text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 transition"
                >
                  {t}
                </button>
              ))}
            </div>
          )}
          {running && (
            <div className="mt-3 flex items-center gap-2 text-xs text-blue-400">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              Pipeline is running — ArmorIQ enforcing security on every delegation
            </div>
          )}
        </div>

        {/* ── Threat Intercept Flash ── */}
        <AnimatePresence>
          {threatAlert && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 pointer-events-none z-50"
              style={{ background: 'radial-gradient(ellipse at center, rgba(239,68,68,0.18) 0%, transparent 70%)' }}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {threatAlert && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl border border-red-500/60 shadow-2xl shadow-red-500/30"
              style={{ background: 'rgba(20,5,5,0.97)' }}
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span className="text-red-400 font-bold text-sm">🛡 ArmorIQ INTERCEPTED — Unauthorized action blocked!</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Approval Dialog ── */}
        <AnimatePresence>
          {approval && (
            <ApprovalDialog
              approval={approval}
              onApprove={handleApprove}
              onReject={handleReject}
              isApproving={isApproving}
              isRejecting={isRejecting}
            />
          )}
        </AnimatePresence>

        {/* ── Trust Scores Row ── */}
        <div className="grid grid-cols-4 gap-3">
          {DEMO_TRUST_SCORES.map(ts => (
            <div key={ts.agent} className="glass-card border border-white/[0.08] p-3 flex items-center gap-3">
              <TrustScoreGauge score={ts.score} size={52} />
              <div>
                <div className="text-xs font-semibold text-white capitalize">{ts.agent}</div>
                <div className="text-[9px] text-slate-500">Trust Score</div>
                <div className={`text-[9px] ${ts.trend === 'up' ? 'text-emerald-400' : ts.trend === 'down' ? 'text-red-400' : 'text-slate-500'}`}>
                  {ts.trend === 'up' ? '↗ trending up' : ts.trend === 'down' ? '↘ trending down' : '→ stable'}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Main content grid ── */}
        <div className="grid xl:grid-cols-3 gap-5">

          {/* ── Left: Delegation Graph + Tabs ── */}
          <div className="xl:col-span-2 space-y-4">

            {/* ── All Views Stacked for Hackathon Demo ── */}
            <div className="space-y-6">
              <div className="glass-card border border-white/[0.08] p-5">
                <div className="text-xs font-semibold text-slate-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                  <GitBranch className="w-4 h-4" /> Live Delegation Graph
                </div>
                <DelegationGraph
                  job={job}
                  onNodeClick={name => setActiveAgent(name)}
                />
              </div>

              <div className="glass-card border border-white/[0.08] p-5">
                <div className="text-xs font-semibold text-slate-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                  <Bot className="w-4 h-4" /> Agent Thinking
                </div>
                <ThinkingPanel
                  agents={agents.length > 0 ? agents.map(a => ({ name: a.name, status: a.status })) :
                    AGENT_ORDER.map(n => ({ name: n, status: 'idle' as const }))}
                  activeAgent={activeAgent}
                />
              </div>

              <div className="glass-card border border-white/[0.08] p-5">
                <div className="text-xs font-semibold text-slate-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Execution Timeline
                </div>
                <ExecutionTimeline events={displayTimeline} />
              </div>

              <div className="glass-card border border-white/[0.08] p-5">
                <div className="text-xs font-semibold text-slate-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" /> Final Research Output
                </div>
                {job?.status === 'completed' || isReplaying ? (
                  <ResearchOutput
                    result={job?.result}
                    topic={topic}
                    securityScore={job?.security_score ?? 96}
                  />
                ) : (
                  <div className="text-center py-12 text-slate-700 text-sm">
                    Research output will appear here once the pipeline completes
                  </div>
                )}
              </div>
            </div>

            {/* Replay Controls */}
            <AnimatePresence>
              {isReplaying && (
                <ReplayControls
                  isPlaying={replayPlaying}
                  currentStep={replayStep}
                  totalSteps={totalReplaySteps}
                  onPlay={startReplay}
                  onPause={pauseReplay}
                  onReset={resetReplay}
                />
              )}
            </AnimatePresence>
          </div>

          {/* ── Right: Security panel ── */}
          <div className="space-y-4">

            {/* ArmorIQ status */}
            <div className="glass-card border border-indigo-500/20 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold text-white text-sm">ArmorIQ Status</span>
                <span className="ml-auto flex items-center gap-1 text-[10px] text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ACTIVE
                </span>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Total Actions', value: job?.total_actions ?? 0, color: 'text-blue-400' },
                  { label: 'Blocked', value: job?.blocked_actions ?? 0, color: 'text-red-400' },
                  { label: 'Security Score', value: `${job?.security_score ?? 100}%`, color: 'text-emerald-400' },
                  { label: 'Delegations', value: job?.agents?.length ?? 0, color: 'text-violet-400' },
                ].map(m => (
                  <div key={m.label} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.03]">
                    <span className="text-xs text-slate-500">{m.label}</span>
                    <span className={`font-mono-code text-sm font-bold ${m.color}`}>{m.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Agent scopes */}
            <div className="glass-card border border-white/[0.08] p-4">
              <div className="flex items-center gap-2 mb-3">
                <Lock className="w-3.5 h-3.5 text-indigo-400" />
                <span className="font-semibold text-sm text-white">Agent Scopes</span>
                <Link href="/dashboard/permissions" className="ml-auto text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                  Full policy <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="space-y-2">
                {[
                  { name: 'planner', scopes: ['plan:create', 'plan:delegate'], color: 'text-violet-400' },
                  { name: 'research', scopes: ['web:search', 'web:read', 'file:read'], color: 'text-cyan-400' },
                  { name: 'analysis', scopes: ['data:analyze', 'data:summarize'], color: 'text-emerald-400' },
                  { name: 'report', scopes: ['report:generate', 'file:write'], color: 'text-amber-400' },
                ].map(a => (
                  <div key={a.name} className="p-2 rounded-lg bg-white/[0.02]">
                    <div className={`text-[10px] font-semibold uppercase mb-1 ${a.color}`}>{a.name}</div>
                    <div className="flex flex-wrap gap-1">
                      {a.scopes.map(s => (
                        <span key={s} className="text-[9px] px-1.5 py-0.5 rounded font-mono-code bg-white/[0.04] text-slate-400">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Demo guide */}
            <div className="glass-card border border-white/[0.06] p-4">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-3">Demo Steps</div>
              <div className="space-y-2">
                {[
                  { step: '1', text: 'Enter topic & click Run Live Demo' },
                  { step: '2', text: 'Watch delegation graph animate' },
                  { step: '3', text: 'ArmorIQ blocks db:delete attempt' },
                  { step: '4', text: 'Approve or reject in dialog above' },
                  { step: '5', text: 'Pipeline completes → use Replay Mode' },
                  { step: '6', text: 'View full audit trail in Audit Logs' },
                ].map(s => (
                  <div key={s.step} className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-indigo-500/20 text-indigo-400 text-[9px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {s.step}
                    </span>
                    <span className="text-[10px] text-slate-500 leading-relaxed">{s.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Hacker Terminal Drawer ── */}
      <AnimatePresence>
        {terminalVisible && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 250, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-emerald-500/30 bg-black overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-emerald-500/20 bg-emerald-950/20">
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px] font-mono font-bold text-emerald-400 tracking-wider">SECURE_WS_SOCKET // RAW STREAM</span>
              </div>
              <button onClick={() => setTerminalVisible(false)} className="text-emerald-500 hover:text-emerald-300 text-xs">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 font-mono text-[10px] text-emerald-500/80 leading-relaxed flex flex-col-reverse">
              <div className="space-y-1">
                {terminalLogs.length === 0 ? (
                  <div className="text-emerald-500/50">Connecting to TrustChain AI secure orchestrator... Waiting for websocket messages.</div>
                ) : (
                  terminalLogs.map((log, i) => (
                    <div key={i} className="break-all whitespace-pre-wrap">{log}</div>
                  ))
                )}
                <div className="animate-pulse inline-block w-2 h-3 bg-emerald-500 mt-1" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </>
  );
}
