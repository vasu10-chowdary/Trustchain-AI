'use client';

export default function Security() {
  const threats = ['Unrestricted Delegation','Permission Escalation','Invisible Agent Chains','Missing Audit Trail','Unverified Identity'];
  const guarantees = [
    { g: 'JWT-Signed Scoped Delegation Tokens', icon: '🔑' },
    { g: 'HMAC-SHA256 Audit Integrity', icon: '🧑‍💻' },
    { g: 'SHA-256 Intent Hash Verification', icon: '🔐' },
    { g: 'Human-in-the-Loop Governance', icon: '👥' },
    { g: 'Real-Time Block Alerts & Notifications', icon: '🚨' },
  ];
  return (
    <section id="security" className="py-28 relative overflow-hidden">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(239,68,68,0.05) 0%, transparent 60%)' }} />
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-semibold tracking-wider uppercase mb-6">Security Guarantees</div>
          <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-white mb-5">
            Every Threat, <span className="text-red-400">Eliminated</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">ArmorIQ eliminates the 5 most dangerous vulnerabilities in multi-agent AI systems at the cryptographic level.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-3">
            <h3 className="text-slate-400 text-xs font-semibold tracking-wider uppercase mb-4">Without TrustChain AI</h3>
            {threats.map(t => (
              <div key={t} className="flex items-center gap-3 p-4 rounded-xl bg-red-500/[0.06] border border-red-500/20">
                <span className="text-red-400 text-lg flex-shrink-0">&#x274c;</span>
                <span className="text-red-300 text-sm font-medium">{t}</span>
              </div>
            ))}
            <div className="mt-4 p-4 rounded-xl bg-red-950/30 border border-red-500/30">
              <p className="text-red-300 text-sm italic">&ldquo;Trust disappears the moment one AI agent delegates work to another.&rdquo;</p>
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-slate-400 text-xs font-semibold tracking-wider uppercase mb-4">With TrustChain AI + ArmorIQ</h3>
            {guarantees.map(g => (
              <div key={g.g} className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20">
                <span className="text-lg flex-shrink-0">{g.icon}</span>
                <span className="text-emerald-300 text-sm font-medium">{g.g}</span>
                <span className="ml-auto text-emerald-400 font-semibold text-xs">&#x2713; ENFORCED</span>
              </div>
            ))}
            <div className="mt-4 p-4 rounded-xl" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(59,130,246,0.1))' }}>
              <div className="text-emerald-400 text-sm font-semibold">&#x1f510; Every AI action is Authorized &middot; Verified &middot; Traceable</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
