'use client';
export default function Architecture() {
  return (
    <section id="architecture" className="py-28 relative overflow-hidden">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(99,102,241,0.08) 0%, transparent 70%)' }} />
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-semibold tracking-wider uppercase mb-6">
            System Architecture
          </div>
          <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-white mb-5">
            ArmorIQ at Every{' '}
            <span className="grad-text">Delegation Boundary</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Every arrow in this diagram is a cryptographically-enforced delegation. No agent acts without authorization.
          </p>
        </div>

        <div className="glass rounded-3xl p-8 border border-white/[0.08]">
          <svg viewBox="0 0 900 480" className="w-full" style={{ maxHeight: 480 }}>
            <defs>
              <filter id="arch-glow">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
              <linearGradient id="ag1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <linearGradient id="ag2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" /><stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
              <marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#6366f1" opacity="0.8" />
              </marker>
            </defs>

            {/* User box */}
            <rect x="370" y="20" width="160" height="56" rx="14" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="1.5" />
            <text x="450" y="44" textAnchor="middle" fill="white" fontSize="13" fontWeight="700" fontFamily="Inter">👤 User</text>
            <text x="450" y="60" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="Inter">Submits Research Request</text>

            {/* Arrow down */}
            <line x1="450" y1="76" x2="450" y2="120" stroke="url(#ag1)" strokeWidth="2" markerEnd="url(#arr)" strokeDasharray="5,3">
              <animate attributeName="stroke-dashoffset" from="0" to="-32" dur="1.5s" repeatCount="indefinite" />
            </line>

            {/* Planner */}
            <rect x="340" y="125" width="220" height="56" rx="14" fill="rgba(139,92,246,0.12)" stroke="#8b5cf6" strokeWidth="1.5" />
            <text x="450" y="148" textAnchor="middle" fill="white" fontSize="13" fontWeight="700" fontFamily="Inter">🧠 Planner Agent</text>
            <text x="450" y="165" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="Inter">Creates Plan · ArmorIQ.capture_plan()</text>

            {/* ArmorIQ center */}
            <ellipse cx="450" cy="255" rx="80" ry="32" fill="rgba(99,102,241,0.2)" stroke="#6366f1" strokeWidth="1.5" filter="url(#arch-glow)" />
            <text x="450" y="251" textAnchor="middle" fill="white" fontSize="13" fontWeight="800" fontFamily="Inter">🔐 ArmorIQ</text>
            <text x="450" y="267" textAnchor="middle" fill="#a78bfa" fontSize="8.5" fontFamily="Inter">TRUST ENGINE · POLICY ENFORCER</text>

            {/* Delegate arrows from planner to ArmorIQ */}
            <line x1="430" y1="181" x2="420" y2="223" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="4,3" opacity="0.7">
              <animate attributeName="stroke-dashoffset" from="0" to="-28" dur="1s" repeatCount="indefinite" />
            </line>
            <line x1="470" y1="181" x2="480" y2="223" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="4,3" opacity="0.7">
              <animate attributeName="stroke-dashoffset" from="0" to="-28" dur="1.2s" repeatCount="indefinite" />
            </line>

            {/* 3 agent nodes */}
            {[
              { x: 120, y: 350, label: '🔍 Research', sub: 'web:search, web:read', col: '#06b6d4' },
              { x: 380, y: 350, label: '📊 Analysis', sub: 'data:analyze', col: '#10b981' },
              { x: 640, y: 350, label: '📄 Report', sub: 'report:generate', col: '#f59e0b' },
            ].map((n, i) => (
              <g key={n.label}>
                <rect x={n.x - 90} y={n.y - 30} width="180" height="60" rx="12"
                  fill={`rgba(10,15,30,0.9)`} stroke={n.col} strokeWidth="1.5" />
                <rect x={n.x - 90} y={n.y - 30} width="180" height="60" rx="12" fill={n.col} opacity="0.06" />
                <text x={n.x} y={n.y - 5} textAnchor="middle" fill="white" fontSize="11" fontWeight="700" fontFamily="Inter">{n.label}</text>
                <text x={n.x} y={n.y + 12} textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="Inter">{n.sub}</text>
                <text x={n.x} y={n.y + 24} textAnchor="middle" fill={n.col} fontSize="8" fontWeight="600" fontFamily="Inter">✓ ArmorIQ.invoke()</text>
                {/* Arrow from ArmorIQ */}
                <line x1={450} y1={287}
                  x2={n.x} y2={n.y - 32}
                  stroke={n.col} strokeWidth="1.5" strokeDasharray="5,4" opacity="0.6" markerEnd="url(#arr)">
                  <animate attributeName="stroke-dashoffset" from="0" to="-36" dur={`${1.2 + i * 0.3}s`} repeatCount="indefinite" />
                </line>
              </g>
            ))}

            {/* Final report */}
            <rect x="360" y="430" width="180" height="40" rx="10" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="1.5" />
            <text x="450" y="455" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700" fontFamily="Inter">✅ Signed Research Report</text>
            <line x1="450" y1="412" x2="450" y2="428" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4,3" markerEnd="url(#arr)" />

            {/* Labels */}
            <text x="140" y="176" fill="#6366f1" fontSize="9" fontFamily="Inter" fontWeight="600" opacity="0.8">delegate(scope)</text>
            <text x="490" y="310" fill="#a78bfa" fontSize="8" fontFamily="Inter" opacity="0.8">Scoped JWT tokens</text>
          </svg>
        </div>
      </div>
    </section>
  );
}
