import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-16 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1L14 4.5V11.5L8 15L2 11.5V4.5L8 1Z" stroke="white" strokeWidth="1.5" fill="none"/><circle cx="8" cy="8" r="2" fill="white"/></svg>
              </div>
              <span className="font-grotesk font-bold text-white">TrustChain AI</span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed">Secure multi-agent research pipeline with cryptographic delegation using ArmorIQ SDK.</p>
            <div className="mt-4"><span className="text-[10px] text-indigo-300 bg-indigo-500/15 px-2 py-0.5 rounded-full font-semibold border border-indigo-500/25">ArmorIQ Hackathon 2025</span></div>
          </div>
          {[{title:'Platform',links:['Dashboard','Research Jobs','Agent Visualization','ArmorIQ Panel','Audit Logs']},{title:'Security',links:['Zero Trust','JWT Delegation','Audit Trail','HMAC Verification','Human Approval']},{title:'Resources',links:['Documentation','API Reference','Architecture','GitHub','Support']}].map(col=>(
            <div key={col.title}>
              <h4 className="text-white font-semibold text-sm mb-4">{col.title}</h4>
              <ul className="space-y-2.5">{col.links.map(l=>(<li key={l}><Link href="/dashboard" className="text-slate-500 text-sm hover:text-white transition-colors">{l}</Link></li>))}</ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/[0.06] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-600 text-sm">&#169; 2025 TrustChain AI. Built for ArmorIQ Hackathon.</p>
          <div className="flex items-center gap-2 text-sm"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /><span className="text-slate-500">All systems operational</span></div>
        </div>
      </div>
    </footer>
  );
}
