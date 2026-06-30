'use client';
import { motion } from 'framer-motion';
import { Shield, CheckCircle2, Copy, Clock, Key } from 'lucide-react';
import type { DelegationPassport } from '@/lib/types';
import { useState } from 'react';

const AGENT_COLORS: Record<string, { border: string; accent: string; glow: string }> = {
  'Research Agent': { border: 'border-cyan-500/30', accent: 'text-cyan-400', glow: 'rgba(6,182,212,0.15)' },
  'Analysis Agent': { border: 'border-emerald-500/30', accent: 'text-emerald-400', glow: 'rgba(16,185,129,0.15)' },
  'Report Agent': { border: 'border-amber-500/30', accent: 'text-amber-400', glow: 'rgba(245,158,11,0.15)' },
  'Planner Agent': { border: 'border-violet-500/30', accent: 'text-violet-400', glow: 'rgba(139,92,246,0.15)' },
};

interface DelegationPassportProps {
  passport: DelegationPassport;
  index?: number;
}

export default function DelegationPassportCard({ passport, index = 0 }: DelegationPassportProps) {
  const [copied, setCopied] = useState(false);
  const col = AGENT_COLORS[passport.agent_name] ?? { border: 'border-indigo-500/30', accent: 'text-indigo-400', glow: 'rgba(99,102,241,0.15)' };
  const expiryDate = new Date(passport.expiry_time);
  const issuedDate = new Date(passport.issued_at);
  const isExpired = expiryDate < new Date();
  const timeLeft = Math.max(0, Math.floor((expiryDate.getTime() - Date.now()) / 60000));

  const copy = () => {
    navigator.clipboard.writeText(passport.delegation_token).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className={`relative overflow-hidden rounded-2xl border p-5 ${col.border}`}
      style={{ background: `linear-gradient(135deg, ${col.glow} 0%, rgba(255,255,255,0.02) 100%)` }}
    >
      {/* Decorative watermark */}
      <div className="absolute top-2 right-3 text-[60px] opacity-[0.04] select-none font-grotesk font-black">TC</div>

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className={`text-[10px] font-semibold uppercase tracking-widest mb-1 ${col.accent}`}>
            ArmorIQ · Delegation Passport
          </div>
          <div className="font-grotesk font-bold text-white text-base">{passport.agent_name}</div>
          <div className="text-xs text-slate-500 mt-0.5">Issued by: {passport.issued_by}</div>
        </div>
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
          passport.verification_status === 'verified' && !isExpired
            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
            : 'bg-red-500/15 text-red-400 border border-red-500/25'
        }`}>
          <CheckCircle2 className="w-3 h-3" />
          {passport.verification_status === 'verified' && !isExpired ? 'VERIFIED' : 'EXPIRED'}
        </div>
      </div>

      {/* Agent ID */}
      <div className="mb-3">
        <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1">Agent ID</div>
        <div className="font-mono-code text-[10px] text-slate-400">{passport.agent_id}</div>
      </div>

      {/* Delegated Scope */}
      <div className="mb-3">
        <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1.5">Delegated Scope</div>
        <div className="flex flex-wrap gap-1">
          {passport.delegated_scope.map(s => (
            <span key={s} className={`px-2 py-0.5 rounded-md text-[10px] font-mono-code bg-white/[0.04] border border-white/[0.08] ${col.accent}`}>
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Allowed Tools */}
      <div className="mb-3">
        <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1.5">Allowed Tools</div>
        <div className="flex flex-wrap gap-1">
          {passport.allowed_tools.map(t => (
            <span key={t} className="px-2 py-0.5 rounded-md text-[10px] bg-white/[0.03] border border-white/[0.06] text-slate-400">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Timestamps */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-black/20 rounded-lg p-2">
          <div className="text-[9px] text-slate-600 mb-0.5">Issued At</div>
          <div className="text-[10px] text-slate-400">{issuedDate.toLocaleTimeString()}</div>
        </div>
        <div className={`rounded-lg p-2 ${isExpired ? 'bg-red-500/10' : 'bg-emerald-500/10'}`}>
          <div className="flex items-center gap-1">
            <Clock className="w-2.5 h-2.5 text-slate-600" />
            <div className="text-[9px] text-slate-600">Time Left</div>
          </div>
          <div className={`text-[10px] font-semibold ${isExpired ? 'text-red-400' : 'text-emerald-400'}`}>
            {isExpired ? 'Expired' : `${timeLeft}m`}
          </div>
        </div>
      </div>

      {/* JWT Token */}
      <div className="mb-3">
        <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1">Delegation Token (JWT · HS256)</div>
        <div className="bg-black/30 rounded-lg p-2.5 border border-white/[0.05] flex items-start gap-2">
          <Key className="w-3 h-3 text-slate-600 mt-0.5 flex-shrink-0" />
          <code className="font-mono-code text-[9px] text-violet-400 break-all flex-1 leading-relaxed">
            {passport.delegation_token.slice(0, 64)}...
          </code>
          <button onClick={copy} className="flex-shrink-0 text-slate-600 hover:text-slate-300 transition">
            {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Plan Hash + Signature */}
      <div className="flex items-center gap-2 pt-3 border-t border-white/[0.05]">
        <Shield className="w-3 h-3 text-emerald-400 flex-shrink-0" />
        <span className="text-[9px] text-emerald-600 font-mono-code truncate flex-1">
          {passport.jwt_signature}
        </span>
        <span className="text-[9px] text-emerald-400 font-semibold">SIGNED</span>
      </div>
    </motion.div>
  );
}
