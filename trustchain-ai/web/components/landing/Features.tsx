'use client';
import { Shield, Lock, Eye, GitBranch, FileCheck, Zap, Bell, BarChart3 } from 'lucide-react';

const FEATURES = [
  {
    icon: Shield,
    color: 'from-blue-500 to-indigo-600',
    glow: 'rgba(59,130,246,0.2)',
    title: 'Cryptographic Delegation',
    desc: 'Every agent receives a JWT-signed delegation token with exact scopes. No token = no execution.',
  },
  {
    icon: Lock,
    color: 'from-violet-500 to-purple-600',
    glow: 'rgba(139,92,246,0.2)',
    title: 'Scope Enforcement',
    desc: 'ArmorIQ.invoke() checks every action against the delegated scope before execution.',
  },
  {
    icon: Eye,
    color: 'from-cyan-500 to-blue-600',
    glow: 'rgba(6,182,212,0.2)',
    title: 'Complete Auditability',
    desc: 'Every agent action is HMAC-SHA256 signed and written to an immutable audit log.',
  },
  {
    icon: GitBranch,
    color: 'from-emerald-500 to-teal-600',
    glow: 'rgba(16,185,129,0.2)',
    title: 'Intent Hashing',
    desc: 'capture_plan() hashes the execution intent before any agent runs — proving original authorization.',
  },
  {
    icon: Bell,
    color: 'from-amber-500 to-orange-600',
    glow: 'rgba(245,158,11,0.2)',
    title: 'Human-in-the-Loop',
    desc: 'Unauthorized actions trigger immediate alerts — admins approve or reject before execution.',
  },
  {
    icon: FileCheck,
    color: 'from-red-500 to-rose-600',
    glow: 'rgba(239,68,68,0.2)',
    title: 'Zero Trust Architecture',
    desc: 'No agent trusts another by default. Every delegation is explicitly authorized and scoped.',
  },
  {
    icon: BarChart3,
    color: 'from-indigo-500 to-blue-600',
    glow: 'rgba(99,102,241,0.2)',
    title: 'Real-Time Monitoring',
    desc: 'WebSocket-powered live dashboard shows agent status, blocked actions, and delegations in real-time.',
  },
  {
    icon: Zap,
    color: 'from-yellow-500 to-amber-600',
    glow: 'rgba(234,179,8,0.2)',
    title: 'Zero Latency Auth',
    desc: 'Sub-millisecond JWT verification adds no perceptible overhead to agent execution pipelines.',
  },
];

export default function Features() {
  return (
    <section id="features" className="py-28 relative">
      <div className="absolute inset-0 bg-grid opacity-50" />
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold tracking-wider uppercase mb-6">
            Platform Capabilities
          </div>
          <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-white mb-5">
            Enterprise Security,{' '}
            <span className="grad-text">Agent Native</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            TrustChain AI brings cryptographic security primitives from traditional cybersecurity
            directly into multi-agent AI pipelines.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title}
                className="group glass-card p-6 hover:border-white/20 transition-all duration-300 hover:-translate-y-1"
                style={{ boxShadow: `0 0 0 0 ${f.glow}` }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 8px 32px ${f.glow}`)}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = `0 0 0 0 ${f.glow}`)}>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-2 text-[15px]">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
