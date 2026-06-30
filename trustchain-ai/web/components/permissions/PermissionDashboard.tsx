'use client';
import { motion } from 'framer-motion';
import { Shield, CheckCircle2, ShieldX, Clock } from 'lucide-react';
import TrustScoreGauge from '@/components/ui/TrustScoreGauge';
import type { TrustScore } from '@/lib/types';

const AGENT_META: Record<string, { icon: string; color: string; allowed: string[]; blocked: string[] }> = {
  planner: {
    icon: '🧠',
    color: 'text-violet-400',
    allowed: ['plan:create', 'plan:delegate', 'read:request'],
    blocked: ['db:delete', 'db:write', 'file:delete', 'send:email', 'execute:shell'],
  },
  research: {
    icon: '🔍',
    color: 'text-cyan-400',
    allowed: ['web:search', 'web:read', 'file:read'],
    blocked: ['db:delete', 'db:write', 'send:email', 'execute:shell', 'file:delete', 'modify:files'],
  },
  analysis: {
    icon: '📊',
    color: 'text-emerald-400',
    allowed: ['data:analyze', 'data:summarize', 'file:read'],
    blocked: ['db:delete', 'db:write', 'file:delete', 'web:search', 'execute:shell'],
  },
  report: {
    icon: '📄',
    color: 'text-amber-400',
    allowed: ['report:generate', 'report:format', 'file:write'],
    blocked: ['db:delete', 'db:write', 'file:delete', 'web:search', 'data:analyze', 'execute:shell'],
  },
};

interface PermissionDashboardProps {
  trustScores?: TrustScore[];
}

export default function PermissionDashboard({ trustScores = [] }: PermissionDashboardProps) {
  const getTrustScore = (agent: string) =>
    trustScores.find(t => t.agent === agent);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {Object.entries(AGENT_META).map(([name, meta], idx) => {
        const ts = getTrustScore(name);
        return (
          <motion.div
            key={name}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08 }}
            className="glass-card border border-white/[0.08] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 p-4 pb-3 border-b border-white/[0.06]">
              <span className="text-2xl">{meta.icon}</span>
              <div className="flex-1">
                <div className={`font-grotesk font-bold text-sm capitalize ${meta.color}`}>
                  {name} Agent
                </div>
                <div className="text-[10px] text-slate-500">
                  {meta.allowed.length} allowed · {meta.blocked.length} blocked
                </div>
              </div>
              {ts && (
                <TrustScoreGauge score={ts.score} size={52} label="Trust" />
              )}
            </div>

            {/* Allowed */}
            <div className="p-4 pb-2">
              <div className="flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">Allowed</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {meta.allowed.map(p => (
                  <span key={p} className="permission-allow">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    {p}
                  </span>
                ))}
              </div>
            </div>

            {/* Blocked */}
            <div className="px-4 pb-4">
              <div className="flex items-center gap-1.5 mb-2 mt-2">
                <ShieldX className="w-3 h-3 text-red-400" />
                <span className="text-[10px] font-semibold text-red-400 uppercase tracking-wider">Blocked</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {meta.blocked.map(p => (
                  <span key={p} className="permission-block">
                    <ShieldX className="w-2.5 h-2.5" />
                    {p}
                  </span>
                ))}
              </div>
            </div>

            {/* Trust trend */}
            {ts && (
              <div className="px-4 pb-3 pt-2 border-t border-white/[0.04]">
                <div className="flex items-center gap-2">
                  <Shield className="w-3 h-3 text-indigo-400" />
                  <span className="text-[9px] text-slate-500">
                    Trust trend: {ts.trend === 'up' ? '↗' : ts.trend === 'down' ? '↘' : '→'} {' '}
                    {ts.blocked_count} blocked / {ts.total_count} total actions
                  </span>
                </div>
                {/* Mini sparkline */}
                <div className="flex items-end gap-0.5 h-4 mt-1.5">
                  {ts.history.map((v, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-sm"
                      style={{
                        height: `${((v - 80) / 20) * 100}%`,
                        minHeight: 2,
                        background: v >= 95 ? '#10b981' : v >= 80 ? '#3b82f6' : '#ef4444',
                        opacity: 0.5 + (i / ts.history.length) * 0.5,
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
