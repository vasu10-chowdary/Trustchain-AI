'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Shield, Lock, Mail, User, ArrowRight, CheckCircle2, Globe, GitBranch } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  width: ((i * 7) % 3) + 1 + 'px',
  height: ((i * 11) % 3) + 1 + 'px',
  background: i % 3 === 0 ? '#06b6d4' : i % 3 === 1 ? '#8b5cf6' : '#10b981',
  left: ((i * 13) % 100) + '%',
  top: ((i * 17) % 100) + '%',
  opacity: (((i * 9) % 5) / 10) + 0.15,
  animationDuration: ((i * 5) % 4) + 3 + 's',
  animationDelay: (i % 4) + 's',
}));

const PERKS = [
  'Cryptographic JWT delegation for every agent',
  'Real-time ArmorIQ threat enforcement',
  'HMAC-SHA256 immutable audit logs',
  'Human-in-the-loop approval workflows',
];

function PasswordStrength({ password }: { password: string }) {
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const colors = ['bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-emerald-500'];
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score - 1] : 'bg-white/[0.06]'}`} />
        ))}
      </div>
      <span className={`text-[10px] font-semibold ${score <= 1 ? 'text-red-400' : score === 2 ? 'text-amber-400' : score === 3 ? 'text-blue-400' : 'text-emerald-400'}`}>
        {password.length > 0 ? labels[score - 1] ?? 'Weak' : ''}
      </span>
    </div>
  );
}

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (!agreed) {
      setError('Please accept the terms of service.');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1400));
    setLoading(false);
    router.push('/dashboard');
  };

  const [oauthProvider, setOauthProvider] = useState<'Google' | 'GitHub' | null>(null);

  const handleOAuth = (provider: 'Google' | 'GitHub') => {
    setOauthProvider(provider);
    setTimeout(() => router.push('/dashboard'), 2500);
  };

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center relative overflow-hidden py-12">
      {/* Background */}
      <div className="absolute inset-0 bg-grid opacity-60" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 60% at 70% 50%, rgba(16,185,129,0.10) 0%, transparent 70%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 40% at 20% 40%, rgba(99,102,241,0.10) 0%, transparent 60%)' }} />

      {/* Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {PARTICLES.map((style, i) => (
          <div key={i} className="absolute rounded-full animate-pulse" style={style} />
        ))}
      </div>

      <div className="relative w-full max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid lg:grid-cols-2 gap-8 items-center"
        >
          {/* Left — Value prop */}
          <div className="hidden lg:block">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L14 4.5V11.5L8 15L2 11.5V4.5L8 1Z" stroke="white" strokeWidth="1.5" fill="none"/>
                  <circle cx="8" cy="8" r="2" fill="white"/>
                </svg>
              </div>
              <div>
                <div className="font-grotesk font-bold text-xl text-white">TrustChain AI</div>
                <div className="text-[10px] text-indigo-400 font-semibold tracking-widest uppercase">Powered by ArmorIQ</div>
              </div>
            </div>

            <h2 className="font-grotesk font-bold text-3xl text-white mb-4 leading-tight">
              The most secure<br />
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">AI agent platform</span><br />
              ever built.
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              Stop worrying about rogue AI agents. TrustChain AI gives every agent
              a cryptographic identity and enforces scope at runtime — every single time.
            </p>

            <div className="space-y-3">
              {PERKS.map((perk, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span className="text-sm text-slate-300">{perk}</span>
                </motion.div>
              ))}
            </div>

            {/* Stats */}
            <div className="mt-10 grid grid-cols-3 gap-4">
              {[
                { value: '100%', label: 'Audit Coverage' },
                { value: '0ms', label: 'Auth Overhead' },
                { value: 'SOC 2', label: 'Ready' },
              ].map(s => (
                <div key={s.label} className="glass-card border border-white/[0.06] p-3 text-center">
                  <div className="font-grotesk font-bold text-lg bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">{s.value}</div>
                  <div className="text-[10px] text-slate-600">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Form */}
          <div>
            {/* Mobile logo */}
            <div className="flex items-center justify-center gap-3 mb-6 lg:hidden">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L14 4.5V11.5L8 15L2 11.5V4.5L8 1Z" stroke="white" strokeWidth="1.5" fill="none"/>
                  <circle cx="8" cy="8" r="2" fill="white"/>
                </svg>
              </div>
              <span className="font-grotesk font-bold text-lg text-white">TrustChain AI</span>
            </div>

            <div className="glass-card border border-white/[0.10] p-8" style={{ boxShadow: '0 0 60px rgba(16,185,129,0.06), 0 32px 64px rgba(0,0,0,0.4)' }}>
              <div className="text-center mb-6">
                <h1 className="font-grotesk font-bold text-2xl text-white mb-1.5">Create your account</h1>
                <p className="text-slate-500 text-sm">Start securing your AI agents in minutes</p>
              </div>

              {/* OAuth */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <button type="button" onClick={() => handleOAuth('Google')} className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 text-sm hover:bg-white/[0.06] hover:text-white transition">
                  <Globe className="w-4 h-4" /> Google
                </button>
                <button type="button" onClick={() => handleOAuth('GitHub')} className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 text-sm hover:bg-white/[0.06] hover:text-white transition">
                  <GitBranch className="w-4 h-4" /> GitHub
                </button>
              </div>

              <div className="flex items-center gap-3 mb-5">
                <div className="flex-1 h-px bg-white/[0.07]" />
                <span className="text-xs text-slate-600">or register with email</span>
                <div className="flex-1 h-px bg-white/[0.07]" />
              </div>

              <form onSubmit={handleSignUp} className="space-y-4">
                {/* Name */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-2 block">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-2 block">Work Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-2 block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-10 pr-10 py-2.5 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <PasswordStrength password={password} />
                </div>

                {/* Terms */}
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div
                    onClick={() => setAgreed(!agreed)}
                    className={`mt-0.5 w-4 h-4 rounded flex-shrink-0 border flex items-center justify-center transition ${agreed ? 'bg-indigo-500 border-indigo-500' : 'border-white/20 bg-white/[0.04]'}`}
                  >
                    {agreed && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>
                  <span className="text-xs text-slate-500 leading-relaxed group-hover:text-slate-400 transition">
                    I agree to the{' '}
                    <a href="#" className="text-indigo-400 hover:underline">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-indigo-400 hover:underline">Privacy Policy</a>
                  </span>
                </label>

                {/* Error */}
                {error && (
                  <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                    {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary justify-center py-3 text-sm disabled:opacity-60 mt-2"
                  style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', boxShadow: loading ? 'none' : '0 0 20px rgba(16,185,129,0.3)' }}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4"/>
                        <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                      </svg>
                      Creating account...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Create Account <ArrowRight className="w-4 h-4" />
                    </span>
                  )}
                </button>
              </form>

              <p className="text-center text-sm text-slate-500 mt-5">
                Already have an account?{' '}
                <Link href="/signin" className="text-indigo-400 hover:text-indigo-300 font-semibold transition">
                  Sign in
                </Link>
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 mt-4 text-[10px] text-slate-600">
              <Shield className="w-3 h-3 text-emerald-500/60" />
              ArmorIQ Zero-Trust · HMAC-SHA256 · SOC 2 Ready
            </div>
          </div>
        </motion.div>
      </div>
      {/* OAuth Modal */}
      <AnimatePresence>
        {oauthProvider && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-card border border-indigo-500/30 p-8 max-w-sm w-full text-center"
            >
              <div className="w-16 h-16 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center mx-auto mb-6">
                {oauthProvider === 'Google' ? <Globe className="w-8 h-8 text-slate-300" /> : <GitBranch className="w-8 h-8 text-slate-300" />}
              </div>
              <h3 className="font-grotesk font-bold text-xl text-white mb-2">Connecting to {oauthProvider}</h3>
              <p className="text-slate-400 text-sm mb-8">Please complete the authentication flow in the popup window.</p>
              <div className="flex items-center justify-center gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
