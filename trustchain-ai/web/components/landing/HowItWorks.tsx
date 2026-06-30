'use client';

const STEPS = [
  {
    step: '01',
    title: 'Submit Research Request',
    desc: 'User submits a research topic. TrustChain AI creates a structured request with policy constraints and registers it with ArmorIQ.',
    code: `api.createJob({\n  topic: "AI trends in Healthcare",\n  description: "Latest trends",\n  priority: "high"\n})`,
    color: '#3b82f6',
  },
  {
    step: '02',
    title: 'ArmorIQ Captures & Delegates',
    desc: 'Planner Agent decomposes the task. ArmorIQ hashes the intent and issues scoped JWT delegation tokens to each downstream agent.',
    code: `armoriq.capture_plan(topic, agents)\n// SHA-256 intent_hash generated\narmoriq.delegate("research", plan_id)\narmoriq.delegate("analysis", plan_id)\narmoriq.delegate("report",   plan_id)`,
    color: '#8b5cf6',
  },
  {
    step: '03',
    title: 'Agents Execute with Enforcement',
    desc: 'Every action goes through ArmorIQ.invoke(). Unauthorized attempts are blocked instantly, logged immutably, and require human approval.',
    code: `# Research agent tries db:delete\nresult = armoriq.invoke(token, "db:delete")\n# BLOCKED: SCOPE_VIOLATION\n# Risk score: 9/10\n# Human approval required`,
    color: '#ef4444',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 relative">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 50% at 20% 50%, rgba(59,130,246,0.06) 0%, transparent 60%)' }} />
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-wider uppercase mb-6">
            How It Works
          </div>
          <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-white mb-5">
            From Request to{' '}
            <span className="grad-text-cyan">Verified Report</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Three steps. Every one cryptographically enforced by ArmorIQ.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {STEPS.map((s) => (
            <div key={s.step} className="glass-card p-6 h-full border border-white/[0.08] hover:border-white/20 transition-all duration-300">
              <div className="flex items-center gap-3 mb-5">
                <span className="font-grotesk font-bold text-4xl" style={{ color: s.color, opacity: 0.3 }}>{s.step}</span>
                <div className="w-px h-8 bg-white/10" />
                <h3 className="font-semibold text-white text-[15px]">{s.title}</h3>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed mb-5">{s.desc}</p>
              <div className="bg-black/40 rounded-xl p-4 border border-white/[0.06]">
                <pre className="font-mono-code text-[11px] leading-relaxed overflow-x-auto whitespace-pre-wrap" style={{ color: s.color }}>{s.code}</pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
