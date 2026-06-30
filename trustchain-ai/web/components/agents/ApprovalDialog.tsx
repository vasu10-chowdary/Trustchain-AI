'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldX, AlertTriangle, Lock, CheckCircle2, Loader2, X } from 'lucide-react';
import type { ApprovalRequest } from '@/lib/types';

const RISK_CONFIG = {
  low:      { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', label: 'LOW' },
  medium:   { color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/30',   label: 'MEDIUM' },
  high:     { color: 'text-orange-400',  bg: 'bg-orange-500/10',  border: 'border-orange-500/30',  label: 'HIGH' },
  critical: { color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/30',     label: 'CRITICAL' },
};

interface ApprovalDialogProps {
  approval: ApprovalRequest;
  onApprove: () => Promise<void>;
  onReject: () => Promise<void>;
  onDismiss?: () => void;
  isApproving: boolean;
  isRejecting: boolean;
}

export default function ApprovalDialog({
  approval,
  onApprove,
  onReject,
  onDismiss,
  isApproving,
  isRejecting,
}: ApprovalDialogProps) {
  const riskLevel = approval.risk_level ?? (
    approval.risk_score >= 8 ? 'critical' :
    approval.risk_score >= 5 ? 'high' :
    approval.risk_score >= 3 ? 'medium' : 'low'
  );
  const risk = RISK_CONFIG[riskLevel];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        className="relative rounded-2xl border-2 border-red-500/50 overflow-hidden"
        style={{ background: 'rgba(10,5,15,0.97)' }}
      >
        {/* Pulsing top bar */}
        <div className="h-1 w-full bg-gradient-to-r from-red-600 via-orange-500 to-red-600 animate-pulse" />

        {/* Header */}
        <div className="flex items-start gap-4 p-5 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center flex-shrink-0">
            <ShieldX className="w-6 h-6 text-red-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-red-400 font-bold text-base">ArmorIQ — Unauthorized Action Blocked</span>
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${risk.bg} ${risk.color} ${risk.border} border`}>
                {risk.label} RISK
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Human administrator review is required before this action can proceed.
            </p>
          </div>
          {onDismiss && (
            <button onClick={onDismiss} className="text-slate-600 hover:text-slate-300 transition p-1">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Details grid */}
        <div className="px-5 pb-4 grid grid-cols-2 gap-3">
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
            <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1">Agent</div>
            <div className="text-sm font-semibold text-white capitalize">{approval.agent}</div>
          </div>
          <div className="bg-red-500/[0.06] border border-red-500/20 rounded-xl p-3">
            <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1">Requested Action</div>
            <code className="text-sm font-bold text-red-300 font-mono-code">{approval.action}</code>
          </div>
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
            <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1">Required Permission</div>
            <code className="text-xs text-amber-300 font-mono-code">{approval.required_permission ?? approval.action}</code>
          </div>
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
            <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1">Risk Score</div>
            <div className={`font-grotesk font-bold text-xl ${risk.color}`}>{approval.risk_score}<span className="text-xs text-slate-500">/10</span></div>
          </div>
        </div>

        {/* Current Scope */}
        {approval.current_scope && approval.current_scope.length > 0 && (
          <div className="px-5 pb-3">
            <div className="flex items-center gap-1.5 mb-2">
              <Lock className="w-3 h-3 text-indigo-400" />
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Current Authorized Scope</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {approval.current_scope.map(s => (
                <span key={s} className="px-2 py-0.5 rounded-lg text-[10px] font-mono-code bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Reason / Policy */}
        <div className="px-5 pb-4">
          <div className="bg-black/40 border border-red-500/15 rounded-xl p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-[10px] text-amber-400 font-semibold mb-1">Policy Violation</div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{approval.reason || approval.policy}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-5 pb-5 flex gap-3">
          <button
            onClick={onApprove}
            disabled={isApproving || isRejecting}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 text-white font-semibold text-sm hover:from-emerald-600 hover:to-emerald-500 shadow-lg shadow-emerald-500/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isApproving
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Approving...</>
              : <><CheckCircle2 className="w-4 h-4" /> Approve & Resume</>
            }
          </button>
          <button
            onClick={onReject}
            disabled={isApproving || isRejecting}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600/15 border border-red-500/40 text-red-400 font-semibold text-sm hover:bg-red-600/25 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRejecting
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Rejecting...</>
              : <><ShieldX className="w-4 h-4" /> Reject Action</>
            }
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
