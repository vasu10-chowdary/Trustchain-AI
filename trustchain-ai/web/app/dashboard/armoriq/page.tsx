'use client';
import Topbar from '@/components/layout/Topbar';
import { Shield, Key, FileCode, CheckCircle2, Search, Link2 } from 'lucide-react';
import { motion } from 'framer-motion';
import ChainViewer from '@/components/ui/ChainViewer';
import DelegationPassportCard from '@/components/ui/DelegationPassport';
import { DEMO_PASSPORTS } from '@/lib/demo-data';

export default function ArmorIQPage() {
  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Topbar title="ArmorIQ Verification" subtitle="Cryptographic enforcement engine for multi-agent delegation" />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* Hero banner */}
        <div className="glass-card border border-indigo-500/20 p-6 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-noise opacity-50" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[100px] rounded-full" />
          
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0 relative z-10 neon-glow">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1 relative z-10">
            <h1 className="font-grotesk font-bold text-2xl text-white mb-2">ArmorIQ Security Fabric is <span className="text-emerald-400">ACTIVE</span></h1>
            <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
              Every agent action in TrustChain AI is cryptographically verified. The Planner agent issues JWT-signed delegation tokens that are evaluated by ArmorIQ before any tool execution. Actions outside the delegated scope are strictly blocked.
            </p>
          </div>
        </div>

        <div className="grid xl:grid-cols-2 gap-6">
          
          {/* Left: Chain Viewer */}
          <div className="space-y-4">
            <div className="glass-card border border-white/[0.08] p-5">
              <div className="flex items-center gap-2 mb-1">
                <Link2 className="w-4 h-4 text-indigo-400" />
                <h2 className="font-semibold text-white">Cryptographic Verification Chain</h2>
              </div>
              <p className="text-xs text-slate-500 mb-6">Trace the cryptographic lineage of an action from user intent to execution.</p>
              
              <ChainViewer />
            </div>

            {/* Architecture diagram description */}
            <div className="glass-card border border-white/[0.08] p-5">
              <div className="flex items-center gap-2 mb-4">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <h2 className="font-semibold text-white">Security Architecture</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Key className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-xs font-semibold text-white">1. Token Issuance</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Planner creates a plan, hashes it, and requests a JWT from ArmorIQ with strict scopes.
                  </p>
                </div>
                <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs font-semibold text-white">2. Scope Evaluation</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Sub-agent attempts an action. ArmorIQ intercepts, decodes the JWT, and verifies the scope.
                  </p>
                </div>
                <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Search className="w-3.5 h-3.5 text-red-400" />
                    <span className="text-xs font-semibold text-white">3. Blocking & Approval</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    If action is outside scope (e.g. db:delete), it is instantly blocked. Human approval is required.
                  </p>
                </div>
                <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs font-semibold text-white">4. Immutable Audit</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Every evaluation is logged and signed with HMAC-SHA256, creating a tamper-proof trail.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Passports */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <div>
                <h2 className="font-semibold text-white text-lg">Active Delegation Passports</h2>
                <p className="text-xs text-slate-500">Live JWT tokens currently issued by the Planner Agent</p>
              </div>
            </div>
            
            <div className="space-y-4">
              {DEMO_PASSPORTS.map((passport, idx) => (
                <DelegationPassportCard key={passport.agent_id} passport={passport} index={idx} />
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
