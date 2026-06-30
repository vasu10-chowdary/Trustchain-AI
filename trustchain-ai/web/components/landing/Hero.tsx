'use client';
import Link from 'next/link';
import { Shield, Zap, Lock, ArrowRight, Play, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

function useAnimatedCounter(target: number | string, duration = 1200) {
  const isNum = typeof target === 'number';
  const [val, setVal] = useState(isNum ? 0 : target);
  useEffect(() => {
    if (!isNum) return;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      setVal(Math.floor(progress * (target as number)));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration, isNum]);
  return val;
}

const AGENT_NODES = [
  { id: 'user', label: 'User', icon: '👤', x: 230, y: 50, color: '#3b82f6' },
  { id: 'planner', label: 'Planner', icon: '🧠', x: 230, y: 150, color: '#8b5cf6' },
  { id: 'research', label: 'Research', icon: '🔍', x: 110, y: 270, color: '#06b6d4' },
  { id: 'analysis', label: 'Analysis', icon: '📊', x: 230, y: 270, color: '#10b981' },
  { id: 'report', label: 'Report', icon: '📄', x: 350, y: 270, color: '#f59e0b' },
  { id: 'output', label: 'Report', icon: '✅', x: 230, y: 380, color: '#10b981' },
];

const CONNECTIONS = [
  { from: [230, 75], to: [230, 130] },
  { from: [230, 175], to: [130, 255] },
  { from: [230, 175], to: [230, 255] },
  { from: [230, 175], to: [350, 255] },
  { from: [130, 295], to: [230, 365] },
  { from: [230, 295], to: [230, 365] },
  { from: [350, 295], to: [230, 365] },
];

// Static particles defined outside the render path to ensure purity
const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  width: ((i * 7) % 3) + 1 + 'px',
  height: ((i * 11) % 3) + 1 + 'px',
  background: i % 3 === 0 ? '#3b82f6' : i % 3 === 1 ? '#8b5cf6' : '#06b6d4',
  left: ((i * 13) % 100) + '%',
  top: ((i * 17) % 100) + '%',
  opacity: (((i * 9) % 5) / 10) + 0.2,
  animationDuration: ((i * 5) % 4) + 2 + 's',
  animationDelay: (i % 3) + 's',
}));

function HeroStat({ v, suffix, label }: { v: number | string; suffix: string; label: string }) {
  const count = useAnimatedCounter(v);
  return (
    <div className="text-center">
      <div className="font-grotesk font-bold text-2xl grad-text">{count}{suffix}</div>
      <div className="text-xs text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-grid opacity-100" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.15) 0%, transparent 70%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 50% at 80% 50%, rgba(139,92,246,0.08) 0%, transparent 60%)' }} />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {PARTICLES.map((style, i) => (
          <div key={i} className="absolute rounded-full animate-pulse" style={style} />
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-20 flex flex-col lg:flex-row items-center gap-16">
        {/* Left — Text */}
        <div className="flex-1 text-center lg:text-left">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold tracking-wider uppercase mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            ArmorIQ Hackathon 2025 · Problem Statement 2
          </div>

          {/* Headline */}
          <h1 className="font-grotesk font-bold text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-tight mb-6">
            <span className="block grad-text">TrustChain AI</span>
            <span className="block text-white/90 text-4xl sm:text-5xl lg:text-5xl mt-2">Secure Agent Delegation</span>
          </h1>

          <p className="text-lg text-slate-400 max-w-xl mb-8 leading-relaxed">
            The first enterprise multi-agent platform with{' '}
            <strong className="text-white">cryptographic delegation enforcement</strong>.
            Every AI action is authorized, scoped, verified, and fully auditable.
          </p>

          {/* Checks */}
          <div className="flex flex-col sm:flex-row gap-3 mb-10">
            {['Cryptographic Delegation', 'Zero-Trust Enforcement', 'Complete Audit Trail'].map(f => (
              <div key={f} className="flex items-center gap-2 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />{f}
              </div>
            ))}
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Link href="/signup" className="btn-primary text-base px-8 py-3.5 justify-center neon-glow">
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/signin" className="btn-secondary text-base px-8 py-3.5 justify-center">
              <Play className="w-4 h-4 text-indigo-400" /> Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-14 flex gap-8 justify-center lg:justify-start">
            {[
              { v: 100, suffix: '%', l: 'Audit Coverage' },
              { v: 0, suffix: 'ms', l: 'Auth Overhead' },
              { v: 'JWT', suffix: '', l: 'Signed Tokens' },
              { v: 'SOC 2', suffix: '', l: 'Ready' },
            ].map(s => (
              <HeroStat key={s.l} v={s.v} suffix={s.suffix} label={s.l} />
            ))}
          </div>
        </div>

        {/* Right — Agent graph */}
        <div className="flex-shrink-0 w-full max-w-sm lg:max-w-md">
          <div className="relative glass rounded-3xl p-6 border border-white/[0.08]" style={{ background: 'rgba(10,15,30,0.8)' }}>
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-slate-400 font-mono-code">ArmorIQ · LIVE</span>
              </div>
              <span className="text-[10px] text-indigo-300 bg-indigo-500/15 px-2 py-0.5 rounded-full font-semibold">CRYPTOGRAPHIC ENFORCEMENT</span>
            </div>

            {/* SVG Graph */}
            <div className="relative">
              <svg viewBox="0 0 460 440" className="w-full">
                <defs>
                  <filter id="glow-h">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b" />
                    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                  <linearGradient id="lineG" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>

                {/* Connection lines */}
                {CONNECTIONS.map((c, i) => (
                  <line key={i}
                    x1={c.from[0]} y1={c.from[1]} x2={c.to[0]} y2={c.to[1]}
                    stroke="url(#lineG)" strokeWidth="1.5" strokeDasharray="5,4"
                    opacity="0.5" filter="url(#glow-h)">
                    <animate attributeName="stroke-dashoffset" from="0" to="-36" dur={`${1.5 + i * 0.3}s`} repeatCount="indefinite" />
                  </line>
                ))}

                {/* ArmorIQ center shield */}
                <g transform="translate(190, 178)" filter="url(#glow-h)">
                  <ellipse cx="40" cy="18" rx="60" ry="22" fill="rgba(99,102,241,0.15)" />
                  <text x="40" y="14" textAnchor="middle" fill="#a78bfa" fontSize="9" fontWeight="700" fontFamily="Inter">🔐 ArmorIQ</text>
                  <text x="40" y="26" textAnchor="middle" fill="#6366f1" fontSize="7" fontFamily="Inter">VERIFIED</text>
                </g>

                {/* Agent nodes */}
                {AGENT_NODES.map(n => (
                  <g key={n.id} transform={`translate(${n.x - 30}, ${n.y - 25})`}>
                    <rect x="0" y="0" width="60" height="50" rx="12"
                      fill="rgba(10,15,30,0.9)" stroke={n.color} strokeWidth="1.5" opacity="0.9"
                    />
                    <rect x="0" y="0" width="60" height="50" rx="12"
                      fill={n.color} opacity="0.08"
                    />
                    <text x="30" y="22" textAnchor="middle" fontSize="16">{n.icon}</text>
                    <text x="30" y="38" textAnchor="middle" fill="white" fontSize="8" fontWeight="600" fontFamily="Inter">{n.label}</text>
                    {/* Pulse ring on planner */}
                    {n.id === 'planner' && (
                      <circle cx="30" cy="25" r="32" fill="none" stroke={n.color} strokeWidth="0.8" opacity="0.4">
                        <animate attributeName="r" values="28;36;28" dur="2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                ))}
              </svg>
            </div>

            {/* Status bar */}
            <div className="mt-4 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                All delegations verified
              </div>
              <div className="text-slate-500 font-mono-code">24 actions · 0 breaches</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
