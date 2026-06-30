'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Copy, CheckCircle2 } from 'lucide-react';
import type { CryptoChainStep } from '@/lib/types';

const DEFAULT_STEPS: CryptoChainStep[] = [
  {
    id: 'intent',
    label: 'User Intent',
    value: '"Research AI Trends in Healthcare 2025"',
    icon: '👤',
    color: 'text-blue-400',
    detail: {
      'Source': 'User input via TrustChain API',
      'Encoding': 'UTF-8',
      'Pre-processing': 'Sanitized, normalized',
    },
  },
  {
    id: 'plan_hash',
    label: 'Plan Hash',
    value: 'a7f2b3c9d1e4f6a8b2c4d6e8f0a2b4c6d8e0f2a4b6c8d0e2f4a6b8c0d2e4f6',
    icon: '#',
    color: 'text-violet-400',
    detail: {
      'Algorithm': 'SHA-256',
      'Input': 'JSON-serialized plan payload (sorted keys)',
      'Output': '256-bit hash hex string',
    },
  },
  {
    id: 'delegation',
    label: 'Delegation Token',
    value: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJyZXNlYXJjaCIsInNjb3BlIjpbIndlYjpzZWFyY2giXX0.sig',
    icon: '🔑',
    color: 'text-cyan-400',
    detail: {
      'Algorithm': 'HS256 (HMAC-SHA256)',
      'Issuer': 'ArmorIQ SDK',
      'Scope': 'web:search, web:read, file:read',
      'TTL': '3600 seconds',
    },
  },
  {
    id: 'tool_call',
    label: 'Tool Execution',
    value: 'ArmorIQ.invoke(token, "web:search", "research", job_id)',
    icon: '⚡',
    color: 'text-emerald-400',
    detail: {
      'Verification': 'Token decoded & scope checked',
      'Result': 'AUTHORIZED',
      'Risk Score': '0 / 10',
    },
  },
  {
    id: 'audit_sig',
    label: 'Audit Signature',
    value: 'hmac-sha256:d1e4f6a8b2c4d6e8f0a2b4c6d8e0f2a4b6c8d0e2f4a6b8c0d2e4f6a8b2c4d6',
    icon: '✍️',
    color: 'text-amber-400',
    detail: {
      'Algorithm': 'HMAC-SHA256',
      'Key': 'ArmorIQ Audit HMAC Key (HSM-stored)',
      'Tamper-proof': 'true',
    },
  },
  {
    id: 'verification',
    label: 'Final Verification',
    value: '✅ PIPELINE VERIFIED — All actions cryptographically accounted for',
    icon: '🛡️',
    color: 'text-emerald-400',
    detail: {
      'Chain integrity': 'VALID',
      'Actions verified': '8 / 8',
      'Blocked': '1 (approved by admin)',
      'Security score': '96%',
    },
  },
];

interface ChainViewerProps {
  steps?: CryptoChainStep[];
}

export default function ChainViewer({ steps = DEFAULT_STEPS }: ChainViewerProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState('');

  const copy = (value: string, id: string) => {
    navigator.clipboard.writeText(value).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="space-y-0">
      {steps.map((step, idx) => (
        <div key={step.id} className="relative">
          {/* Connector line */}
          {idx < steps.length - 1 && (
            <div className="absolute left-5 top-12 bottom-0 w-px bg-gradient-to-b from-indigo-500/30 to-transparent z-0" />
          )}

          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.08 }}
            className="relative z-10"
          >
            <button
              onClick={() => setExpanded(expanded === step.id ? null : step.id)}
              className="w-full flex items-start gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition text-left group"
            >
              {/* Icon bubble */}
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center flex-shrink-0 text-base">
                {step.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-xs font-semibold uppercase tracking-wider mb-0.5 ${step.color}`}>
                  {step.label}
                </div>
                <div className="font-mono-code text-[10px] text-slate-400 truncate leading-relaxed">
                  {step.value}
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={e => { e.stopPropagation(); copy(step.value, step.id); }}
                  className="opacity-0 group-hover:opacity-100 transition text-slate-600 hover:text-slate-300 p-1"
                >
                  {copied === step.id
                    ? <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    : <Copy className="w-3 h-3" />
                  }
                </button>
                <ChevronRight
                  className={`w-3.5 h-3.5 text-slate-600 transition-transform ${expanded === step.id ? 'rotate-90' : ''}`}
                />
              </div>
            </button>

            <AnimatePresence>
              {expanded === step.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden ml-13 pl-3 ml-[52px]"
                >
                  <div className="bg-black/30 border border-white/[0.06] rounded-xl p-3 mb-3 space-y-2">
                    {Object.entries(step.detail).map(([k, v]) => (
                      <div key={k} className="flex items-start gap-2 text-[11px]">
                        <span className="text-slate-500 w-28 flex-shrink-0">{k}</span>
                        <span className="text-slate-300 font-mono-code break-all">{v}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      ))}
    </div>
  );
}
