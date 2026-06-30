'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Shield, Lock, Mail, ArrowRight, Globe, GitBranch } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  width: ((i * 7) % 3) + 1 + 'px',
  height: ((i * 11) % 3) + 1 + 'px',
  background: i % 3 === 0 ? '#3b82f6' : i % 3 === 1 ? '#8b5cf6' : '#06b6d4',
  left: ((i * 13) % 100) + '%',
  top: ((i * 17) % 100) + '%',
  opacity: (((i * 9) % 5) / 10) + 0.15,
  animationDuration: ((i * 5) % 4) + 3 + 's',
  animationDelay: (i % 4) + 's',
}));

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    // Simulate auth — redirect to dashboard
    await new Promise(r => setTimeout(r, 1200));
    setLoading(false);
    router.push('/dashboard');
  };

  const handleQuickAccess = () => {
    setLoading(true);
    setTimeout(() => router.push('/dashboard'), 800);
  };

  const [oauthProvider, setOauthProvider] = useState<'Google' | 'GitHub' | null>(null);

  const handleOAuth = (provider: 'Google' | 'GitHub') => {
    setOauthProvider(provider);
    setTimeout(() => router.push('/dashboard'), 2500);
  };

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-grid opacity-60" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 60% at 30% 50%, rgba(99,102,241,0.12) 0%, transparent 70%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 40% at 80% 30%, rgba(139,92,246,0.08) 0%, transparent 60%)' }} />

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {PARTICLES.map((style, i) => (
          <div key={i} className="absolute rounded-full animate-pulse" style={style} />
        ))}
      </div>

      <div className="relative w-full max-w-md mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                <path d="M8 1L14 4.5V11.5L8 15L2 11.5V4.5L8 1Z" stroke="white" strokeWidth="1.5" fill="none"/>
                <circle cx="8" cy="8" r="2" fill="white"/>
              </svg>
            </div>
            <div>
              <div className="font-grotesk font-bold text-xl text-white tracking-tight">TrustChain AI</div>
              <div className="text-[10px] text-indigo-400 font-semibold tracking-widest uppercase">Powered by ArmorIQ</div>
            </div>
          </div>

          {/* Card */}
          <div className="glass-card border border-white/[0.10] p-8" style={{ boxShadow: '0 0 60px rgba(99,102,241,0.08), 0 32px 64px rgba(0,0,0,0.4)' }}>
            {/* Header */}
            <div className="text-center mb-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold tracking-wider uppercase mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Secure Access
              </div>
              <h1 className="font-grotesk font-bold text-2xl text-white mb-1.5">Welcome back</h1>
              <p className="text-slate-500 text-sm">Sign in to your TrustChain AI dashboard</p>
            </div>

            {/* Quick demo access */}
            <button
              onClick={handleQuickAccess}
              disabled={loading}
              className="w-full mb-5 py-2.5 px-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-sm font-semibold hover:bg-indigo-500/20 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Shield className="w-4 h-4" />
              Quick Demo Access (Hackathon Mode)
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-white/[0.07]" />
              <span className="text-xs text-slate-600">or sign in with email</span>
              <div className="flex-1 h-px bg-white/[0.07]" />
            </div>

            {/* Form */}
            <form onSubmit={handleSignIn} className="space-y-4">
              {/* Email */}
              <div>
                <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-2 block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="admin@trustchain.ai"
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Password</label>
                  <a href="#" className="text-[11px] text-indigo-400 hover:text-indigo-300 transition">Forgot password?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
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
              </div>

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
                className="w-full btn-primary justify-center py-3 text-sm disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: loading ? 'none' : '0 0 20px rgba(99,102,241,0.35)' }}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4"/>
                      <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                    </svg>
                    Authenticating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign In <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </button>
            </form>

            {/* OAuth */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => handleOAuth('Google')} className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 text-sm hover:bg-white/[0.06] hover:text-white transition">
              <Globe className="w-4 h-4" /> Google
              </button>
              <button type="button" onClick={() => handleOAuth('GitHub')} className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 text-sm hover:bg-white/[0.06] hover:text-white transition">
              <GitBranch className="w-4 h-4" /> GitHub
              </button>
            </div>

            {/* Sign up link */}
            <p className="text-center text-sm text-slate-500 mt-6">
              Don't have an account?{' '}
              <Link href="/signup" className="text-indigo-400 hover:text-indigo-300 font-semibold transition">
                Sign up free
              </Link>
            </p>
          </div>

          {/* Security badge */}
          <div className="flex items-center justify-center gap-2 mt-5 text-[10px] text-slate-600">
            <Shield className="w-3 h-3 text-indigo-500/60" />
            Protected by ArmorIQ Zero-Trust Security · HMAC-SHA256 Encrypted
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
