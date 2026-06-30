'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Bot, ClipboardList, Shield, ScrollText, Settings, ChevronRight, Zap, Key } from 'lucide-react';
import TrustScoreGauge from '@/components/ui/TrustScoreGauge';
import { useState, useEffect } from 'react';

const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Bot, label: 'Live Pipeline', href: '/dashboard/agents' },
  { icon: Key, label: 'Permissions', href: '/dashboard/permissions' },
  { icon: Shield, label: 'ArmorIQ', href: '/dashboard/armoriq' },
  { icon: ScrollText, label: 'Audit Logs', href: '/dashboard/audit' },
  { icon: ClipboardList, label: 'All Jobs', href: '/dashboard/jobs' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [score, setScore] = useState(0);

  useEffect(() => {
    // Animate score on mount
    setTimeout(() => setScore(98), 500);
  }, []);

  return (
    <aside className="w-64 flex-shrink-0 border-r border-white/[0.06] flex flex-col h-screen sticky top-0 overflow-y-auto" style={{background:'rgba(3,7,18,0.95)'}}>
      <div className="p-6 border-b border-white/[0.06]">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/20">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="none"><path d="M8 1L14 4.5V11.5L8 15L2 11.5V4.5L8 1Z" stroke="white" strokeWidth="1.5" fill="none"/><circle cx="8" cy="8" r="2" fill="white"/></svg>
          </div>
          <div>
            <div className="font-grotesk font-bold text-base text-white leading-none">TrustChain AI</div>
            <div className="text-[10px] text-emerald-400 font-bold tracking-widest mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ARMORIQ SECURED
            </div>
          </div>
        </Link>
      </div>
      
      <nav className="flex-1 p-4 space-y-1.5">
        <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-3 px-3">Enterprise Controls</div>
        {NAV.map(item => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`sidebar-item ${active ? 'active' : ''}`}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 font-semibold">{item.label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/[0.06] space-y-4">
        {/* Security Score Widget */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Global Security</div>
            <div className="text-sm font-bold text-white">Score Status</div>
          </div>
          <TrustScoreGauge score={score} size={42} showNumber={true} />
        </div>

        {/* ArmorIQ Status */}
        <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/10 to-indigo-500/0 -translate-x-full group-hover:animate-[scanner_2s_linear_infinite]" />
          <div className="flex items-center gap-2 mb-2 relative z-10">
            <Shield className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold text-indigo-300 tracking-wide uppercase">ArmorIQ</span>
            <span className="ml-auto flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <div className="text-[10px] text-indigo-200/70 leading-relaxed relative z-10">
            Cryptographic enforcement active. All agent delegations verified.
          </div>
        </div>
      </div>
    </aside>
  );
}
