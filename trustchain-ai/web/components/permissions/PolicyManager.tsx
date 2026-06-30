'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, CheckCircle2, ShieldX, Clock, Edit2, Save, X } from 'lucide-react';
import type { PolicyRule, PolicyAction } from '@/lib/types';

const POLICY_CONFIG: Record<PolicyAction, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  allow: {
    label: 'Allow',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/25',
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  block: {
    label: 'Block',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/25',
    icon: <ShieldX className="w-3 h-3" />,
  },
  approval_required: {
    label: 'Approval Required',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/25',
    icon: <Clock className="w-3 h-3" />,
  },
};

const RISK_COLOR: Record<string, string> = {
  low: 'text-emerald-400',
  medium: 'text-amber-400',
  high: 'text-orange-400',
  critical: 'text-red-400',
};

const AGENTS = ['research', 'analysis', 'report', 'planner'];

interface PolicyManagerProps {
  rules: PolicyRule[];
  onUpdate?: (id: string, newAction: PolicyAction) => void;
}

export default function PolicyManager({ rules, onUpdate }: PolicyManagerProps) {
  const [selectedAgent, setSelectedAgent] = useState<string>('research');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<PolicyAction>('allow');
  const [localRules, setLocalRules] = useState<PolicyRule[]>(rules);

  const filtered = localRules.filter(r => r.agent === selectedAgent);

  const startEdit = (rule: PolicyRule) => {
    setEditingId(rule.id);
    setEditValue(rule.policy_action);
  };

  const saveEdit = (id: string) => {
    setLocalRules(prev =>
      prev.map(r => r.id === id ? { ...r, policy_action: editValue } : r)
    );
    onUpdate?.(id, editValue);
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      {/* Agent tabs */}
      <div className="flex gap-2 flex-wrap">
        {AGENTS.map(agent => (
          <button
            key={agent}
            onClick={() => setSelectedAgent(agent)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition capitalize ${
              selectedAgent === agent
                ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300'
                : 'bg-white/[0.04] border border-white/[0.08] text-slate-400 hover:text-white'
            }`}
          >
            {agent} Agent
          </button>
        ))}
      </div>

      {/* Policy table */}
      <div className="glass-card border border-white/[0.08] overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06]">
          <Shield className="w-3.5 h-3.5 text-indigo-400" />
          <span className="font-semibold text-sm text-white capitalize">{selectedAgent} Agent — Policy Rules</span>
          <span className="ml-auto text-[10px] text-slate-500">{filtered.length} rules</span>
        </div>

        <div className="divide-y divide-white/[0.04]">
          {filtered.map((rule, idx) => {
            const cfg = POLICY_CONFIG[rule.policy_action];
            const isEditing = editingId === rule.id;

            return (
              <motion.div
                key={rule.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="flex items-center gap-4 px-4 py-3 hover:bg-white/[0.02] transition group"
              >
                {/* Action name */}
                <code className="font-mono-code text-xs text-slate-300 flex-1">{rule.action}</code>

                {/* Risk level */}
                {rule.risk_level && (
                  <span className={`text-[9px] font-bold uppercase w-14 ${RISK_COLOR[rule.risk_level]}`}>
                    {rule.risk_level}
                  </span>
                )}

                {/* Policy badge / editor */}
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={editValue}
                      onChange={e => setEditValue(e.target.value as PolicyAction)}
                      className="text-xs bg-white/[0.06] border border-white/[0.12] rounded-lg px-2 py-1 text-white outline-none"
                    >
                      <option value="allow">Allow</option>
                      <option value="block">Block</option>
                      <option value="approval_required">Approval Required</option>
                    </select>
                    <button onClick={() => saveEdit(rule.id)} className="text-emerald-400 hover:text-emerald-300 transition">
                      <Save className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-slate-500 hover:text-slate-300 transition">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
                      {cfg.icon}
                      {cfg.label}
                    </span>
                    {rule.editable && (
                      <button
                        onClick={() => startEdit(rule)}
                        className="opacity-0 group-hover:opacity-100 transition text-slate-500 hover:text-white p-1"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    )}
                    {!rule.editable && (
                      <span className="text-[9px] text-slate-700 opacity-0 group-hover:opacity-100 transition">locked</span>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <p className="text-[10px] text-slate-600 flex items-center gap-1.5">
        <Edit2 className="w-3 h-3" />
        Hover over editable rows to modify policy actions. Changes are applied in demo mode.
      </p>
    </div>
  );
}
