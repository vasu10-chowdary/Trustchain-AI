'use client';
import Topbar from '@/components/layout/Topbar';
import { Shield, Key, Bell, User, Database, Zap, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Topbar title="Settings" subtitle="Platform configuration and preferences" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-2xl">

        {/* ArmorIQ Config */}
        <div className="glass-card border border-indigo-500/20 p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <Shield className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">ArmorIQ Configuration</h2>
              <p className="text-xs text-slate-500 mt-0.5">Cryptographic enforcement settings</p>
            </div>
            <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> Active
            </span>
          </div>
          <div className="space-y-4">
            {[
              { label: 'Delegation Token TTL', value: '3600s (1 hour)', type: 'text' },
              { label: 'Signature Algorithm', value: 'HS256 (HMAC-SHA256)', type: 'text' },
              { label: 'Audit Log Retention', value: '90 days', type: 'text' },
            ].map(f => (
              <div key={f.label} className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
                <div className="text-sm text-slate-400">{f.label}</div>
                <div className="font-mono-code text-sm text-white">{f.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* API Keys */}
        <div className="glass-card border border-white/[0.08] p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-xl bg-violet-500/20 flex items-center justify-center">
              <Key className="w-4 h-4 text-violet-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">API Configuration</h2>
              <p className="text-xs text-slate-500 mt-0.5">Backend connection settings</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-500 font-semibold tracking-wider uppercase mb-2 block">
                Backend API URL
              </label>
              <input
                defaultValue={process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}
                className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-indigo-500/50 font-mono-code"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 font-semibold tracking-wider uppercase mb-2 block">
                OpenAI API Key
              </label>
              <input
                type="password"
                placeholder="sk-... (optional — demo mode works without)"
                className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-indigo-500/50 placeholder:text-slate-600"
              />
            </div>
          </div>
        </div>

        {/* Team */}
        <div className="glass-card border border-white/[0.08] p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <User className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">Team & Access</h2>
              <p className="text-xs text-slate-500 mt-0.5">Role-based access control</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { name: 'Admin', role: 'Admin', color: 'text-violet-400' },
              { name: 'Analyst', role: 'User', color: 'text-blue-400' },
            ].map(u => (
              <div key={u.name} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                  {u.name[0]}
                </div>
                <div className="flex-1">
                  <div className="text-sm text-white font-medium">{u.name}</div>
                </div>
                <span className={`text-xs font-semibold ${u.color}`}>{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
