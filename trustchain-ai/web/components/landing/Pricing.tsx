'use client';
import Link from 'next/link';
import { Check } from 'lucide-react';

const PLANS = [
  { name: 'Starter', price: '$0', period: 'forever', desc: 'For hackathon demos and evaluation.', highlight: false, cta: 'Start Free',
    features: ['5 research jobs/month','3 agents per pipeline','Basic audit logs','ArmorIQ sandbox','Community support'] },
  { name: 'Enterprise', price: '$499', period: 'per month', desc: 'For production AI agent deployments.', highlight: true, cta: 'Start Free Trial',
    features: ['Unlimited research jobs','Unlimited agents','Immutable audit trail','ArmorIQ production SDK','Human-in-the-loop','SSO + RBAC','SLA 99.9%','Dedicated support'] },
  { name: 'Government', price: 'Custom', period: 'contact us', desc: 'For regulated industries and agencies.', highlight: false, cta: 'Contact Sales',
    features: ['On-premise deployment','Air-gapped support','FIPS 140-2 compliance','Custom audit retention','FedRAMP ready','Dedicated CSM','Custom SLA'] },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-28 relative">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold tracking-wider uppercase mb-6">Pricing</div>
          <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-white mb-5">Enterprise <span className="grad-text">Security</span> for Every Scale</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 items-start">
          {PLANS.map(p => (
            <div key={p.name} className={`glass-card p-7 border relative overflow-hidden ${ p.highlight ? 'border-indigo-500/50 neon-glow' : 'border-white/10' }`}>
              {p.highlight && <div className="absolute top-4 right-4 px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-[10px] font-semibold tracking-wider">MOST POPULAR</div>}
              {p.highlight && <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-violet-500/5 pointer-events-none" />}
              <div className="relative">
                <div className="text-xs text-slate-500 font-semibold tracking-wider uppercase mb-1">{p.name}</div>
                <div className="flex items-baseline gap-2 mb-1"><span className="font-grotesk font-bold text-4xl text-white">{p.price}</span><span className="text-slate-500 text-sm">/ {p.period}</span></div>
                <p className="text-slate-400 text-sm mb-6">{p.desc}</p>
                <ul className="space-y-2.5 mb-8">
                  {p.features.map(f => (<li key={f} className="flex items-center gap-2.5 text-sm text-slate-300"><Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />{f}</li>))}
                </ul>
                <Link href="/dashboard" className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${ p.highlight ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white hover:from-blue-500 hover:to-violet-500' : 'bg-white/[0.06] border border-white/10 text-white hover:bg-white/10' }`}>{p.cta}</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
