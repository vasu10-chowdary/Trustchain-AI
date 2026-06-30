'use client';
import { Bell, Search, User, Shield } from 'lucide-react';

interface TopbarProps { title: string; subtitle?: string; }

export default function Topbar({ title, subtitle }: TopbarProps) {
  return (
    <header className="border-b border-white/[0.06] px-6 py-4 flex items-center justify-between gap-4 sticky top-0 z-40 bg-[#030712]/90 backdrop-blur-xl">
      <div>
        <h1 className="font-grotesk font-bold text-lg text-white">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-500 text-sm">
          <Search className="w-3.5 h-3.5" /><span>Search...</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-emerald-400 text-xs font-semibold">ArmorIQ Active</span>
        </div>
        <button className="relative w-8 h-8 rounded-lg glass flex items-center justify-center hover:bg-white/10 transition">
          <Bell className="w-4 h-4 text-slate-400" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 border border-[#030712]" />
        </button>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center cursor-pointer">
          <User className="w-4 h-4 text-white" />
        </div>
      </div>
    </header>
  );
}
