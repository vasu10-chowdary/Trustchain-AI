'use client';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const MESSAGES = [
  '⚡ ArmorIQ ACTIVE · Cryptographic Enforcement ON',
  '🔐 JWT Delegation Token Issued → planner',
  '✅ Scope Verified: web:search → ALLOWED',
  '⛔ BLOCKED: db:delete → SCOPE_VIOLATION',
  '🔏 HMAC-SHA256 Audit Signature Computed',
  '🧠 Planner dispatching agents with scoped tokens',
  '🔍 Research Agent querying: web:read authorized',
  '📊 Analysis Agent: data:summarize → ALLOWED',
  '🛡 ArmorIQ Zero-Trust Policy Enforced',
  '⏳ Human approval requested for network:post',
  '✔ Action approved by admin → pipeline resuming',
  '📄 Report Agent: file:write → ALLOWED',
  '🔗 Delegation chain cryptographically verified',
  '🌐 All 4 agents completed · 0 breaches detected',
];

export default function SecurityTickerBanner() {
  const trackRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative w-full overflow-hidden border-y border-indigo-500/20 bg-indigo-950/20 py-2 flex items-center">
      {/* Left fade */}
      <div className="absolute left-0 top-0 bottom-0 w-20 z-10" style={{ background: 'linear-gradient(90deg, #030712, transparent)' }} />
      {/* Right fade */}
      <div className="absolute right-0 top-0 bottom-0 w-20 z-10" style={{ background: 'linear-gradient(-90deg, #030712, transparent)' }} />

      <div className="flex gap-0 w-full overflow-hidden">
        <motion.div
          ref={trackRef}
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          className="flex flex-shrink-0 gap-12 whitespace-nowrap"
        >
          {/* Duplicate for seamless loop */}
          {[...MESSAGES, ...MESSAGES].map((msg, i) => (
            <span key={i} className="text-[10px] font-mono text-indigo-300/60 flex items-center gap-3">
              <span className="w-1 h-1 rounded-full bg-indigo-400/40 inline-block flex-shrink-0" />
              {msg}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
