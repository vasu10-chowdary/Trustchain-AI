'use client';
import { motion, AnimatePresence } from 'framer-motion';
import type { TimelineEvent } from '@/lib/types';
import { CheckCircle2, ShieldX, Clock, Zap, GitBranch, User, FileText, AlertTriangle } from 'lucide-react';

const EVENT_CONFIG: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
  plan_captured:      { icon: <FileText className="w-3.5 h-3.5" />,   color: 'text-violet-400',  bg: 'bg-violet-500/15',  border: 'border-violet-500/30' },
  delegation_created: { icon: <GitBranch className="w-3.5 h-3.5" />, color: 'text-indigo-400',  bg: 'bg-indigo-500/15',  border: 'border-indigo-500/30' },
  agent_started:      { icon: <Zap className="w-3.5 h-3.5" />,        color: 'text-blue-400',    bg: 'bg-blue-500/15',    border: 'border-blue-500/30' },
  tool_executed:      { icon: <CheckCircle2 className="w-3.5 h-3.5" />,color: 'text-emerald-400',bg: 'bg-emerald-500/15', border: 'border-emerald-500/30' },
  action_blocked:     { icon: <ShieldX className="w-3.5 h-3.5" />,    color: 'text-red-400',     bg: 'bg-red-500/15',     border: 'border-red-500/30' },
  approval_requested: { icon: <AlertTriangle className="w-3.5 h-3.5" />,color: 'text-amber-400', bg: 'bg-amber-500/15',   border: 'border-amber-500/30' },
  action_approved:    { icon: <CheckCircle2 className="w-3.5 h-3.5" />,color: 'text-emerald-400',bg: 'bg-emerald-500/15', border: 'border-emerald-500/30' },
  action_rejected:    { icon: <ShieldX className="w-3.5 h-3.5" />,    color: 'text-red-400',     bg: 'bg-red-500/15',     border: 'border-red-500/30' },
  agent_completed:    { icon: <CheckCircle2 className="w-3.5 h-3.5" />,color: 'text-emerald-400',bg: 'bg-emerald-500/15', border: 'border-emerald-500/30' },
  pipeline_completed: { icon: <CheckCircle2 className="w-3.5 h-3.5" />,color: 'text-cyan-400',   bg: 'bg-cyan-500/15',    border: 'border-cyan-500/30' },
  error:              { icon: <AlertTriangle className="w-3.5 h-3.5" />,color: 'text-red-400',    bg: 'bg-red-500/15',     border: 'border-red-500/30' },
};

interface ExecutionTimelineProps {
  events: TimelineEvent[];
}

export default function ExecutionTimeline({ events }: ExecutionTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-700 text-xs text-center">
        <Clock className="w-8 h-8 mb-3 opacity-30" />
        <p>Timeline events will appear here</p>
        <p className="mt-1 opacity-70">Start a pipeline to see live execution</p>
      </div>
    );
  }

  return (
    <div className="space-y-0 relative">
      <AnimatePresence>
        {events.map((event, idx) => {
          const cfg = EVENT_CONFIG[event.type] ?? EVENT_CONFIG.tool_executed;
          const time = new Date(event.timestamp).toLocaleTimeString([], {
            hour: '2-digit', minute: '2-digit', second: '2-digit',
          });

          return (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.35 }}
              className="relative flex gap-3 pb-4"
            >
              {/* Connector */}
              {idx < events.length - 1 && (
                <div className="absolute left-[18px] top-9 bottom-0 w-px bg-gradient-to-b from-white/10 to-transparent" />
              )}

              {/* Icon */}
              <div className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 z-10 ${cfg.bg} ${cfg.border} ${cfg.color}`}>
                {cfg.icon}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-white">{event.message}</span>
                  {event.agent && (
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase ${cfg.bg} ${cfg.color}`}>
                      {event.agent}
                    </span>
                  )}
                  {event.risk_score !== undefined && event.risk_score > 0 && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold bg-red-500/15 text-red-400">
                      Risk {event.risk_score}/10
                    </span>
                  )}
                </div>
                {event.detail && (
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{event.detail}</p>
                )}
                <div className="flex items-center gap-1 mt-1">
                  <User className="w-2.5 h-2.5 text-slate-700" />
                  <span className="text-[9px] text-slate-600 font-mono-code">{time}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
