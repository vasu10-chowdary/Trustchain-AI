'use client';
import { useState, useRef, useEffect } from 'react';
import { Bell, Search, User, Shield, LogOut, Settings, CreditCard, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

interface TopbarProps { title: string; subtitle?: string; }

export default function Topbar({ title, subtitle }: TopbarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="border-b border-white/[0.06] px-6 py-4 flex items-center justify-between gap-4 sticky top-0 z-40 bg-[#030712]/90 backdrop-blur-xl">
      <div>
        <h1 className="font-grotesk font-bold text-lg text-white">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3 ml-auto relative" ref={dropdownRef}>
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
        
        {/* Profile Trigger */}
        <button 
          onClick={() => setProfileOpen(!profileOpen)}
          className="flex items-center gap-2 ml-1 p-1 pr-2 rounded-lg hover:bg-white/[0.04] transition"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>

        {/* Profile Dropdown Menu */}
        <AnimatePresence>
          {profileOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 top-[calc(100%+8px)] w-64 glass-card border border-indigo-500/20 shadow-2xl p-2 z-50 origin-top-right"
            >
              {/* User details */}
              <div className="p-3 border-b border-white/[0.06] mb-1">
                <div className="font-semibold text-white text-sm">Enterprise Admin</div>
                <div className="text-xs text-slate-400 truncate mt-0.5">admin@trustchain.ai</div>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">
                  Pro Plan (Hackathon)
                </div>
              </div>

              {/* Menu items */}
              <div className="space-y-0.5 mt-1">
                <Link href="/dashboard/settings" onClick={() => setProfileOpen(false)} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition">
                  <Settings className="w-4 h-4 text-slate-400" />
                  Account Settings
                </Link>
                <Link href="/dashboard/billing" onClick={() => setProfileOpen(false)} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition">
                  <CreditCard className="w-4 h-4 text-slate-400" />
                  Billing & Usage
                </Link>
              </div>

              <div className="h-px bg-white/[0.06] my-1.5" />

              <Link href="/signin" className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition">
                <LogOut className="w-4 h-4" />
                Sign Out
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
