'use client';
import { useState } from 'react';
import Topbar from '@/components/layout/Topbar';
import { CreditCard, Check, Zap, Shield, Crown, Building2, CheckCircle2, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const USAGE_STATS = [
  { label: 'Secure Agent Invocations', used: 842, limit: 1000, color: 'bg-emerald-500' },
  { label: 'ArmorIQ Verifications', used: 3491, limit: 5000, color: 'bg-blue-500' },
  { label: 'Audit Log Storage (GB)', used: 2.1, limit: 5, color: 'bg-indigo-500' },
];

const PACKAGES = [
  {
    name: 'Pro Plan (Hackathon)',
    price: '$0',
    period: '/ month',
    desc: 'For early adopters testing TrustChain AI.',
    features: ['1,000 Agent Invocations', '5,000 ArmorIQ Verifications', '5GB Audit Storage', 'Community Support'],
    icon: <Zap className="w-5 h-5 text-indigo-400" />,
    current: true,
  },
  {
    name: 'Enterprise Shield',
    price: '$499',
    period: '/ month',
    desc: 'Production-ready agent orchestration.',
    features: ['Unlimited Invocations', 'Unlimited Verifications', 'SOC 2 Compliance Docs', 'Priority 24/7 Support'],
    icon: <Shield className="w-5 h-5 text-emerald-400" />,
    current: false,
    highlight: true,
  },
  {
    name: 'GovCloud Elite',
    price: 'Custom',
    period: '',
    desc: 'For highly regulated industries.',
    features: ['Air-gapped Deployment', 'FIPS 140-2 Validated', 'Dedicated HSM Support', 'Assigned Security Rep'],
    icon: <Building2 className="w-5 h-5 text-amber-400" />,
    current: false,
  }
];

export default function BillingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [showUpgradeModal, setShowUpgradeModal] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpgrade = (pkgName: string) => {
    setShowUpgradeModal(pkgName);
  };

  const simulateCheckout = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setShowUpgradeModal(null);
        setShowPaymentModal(false);
      }, 2000);
    }, 1500);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Topbar title="Billing & Usage" subtitle="Manage your subscription and monitor platform limits" />
      
      <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-6xl mx-auto w-full">
        
        {/* Current Usage */}
        <div className="glass-card border border-white/[0.08] p-6">
          <h2 className="font-grotesk font-bold text-lg text-white mb-6">Current Usage</h2>
          <div className="space-y-6">
            {USAGE_STATS.map((stat, i) => {
              const percent = (stat.used / stat.limit) * 100;
              return (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-300 font-medium">{stat.label}</span>
                    <span className="text-slate-400">
                      <span className="text-white font-semibold">{stat.used.toLocaleString()}</span> / {stat.limit.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 1, delay: i * 0.1, ease: 'easeOut' }}
                      className={`h-full rounded-full ${stat.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 pt-5 border-t border-white/[0.06] flex items-center justify-between">
            <div className="text-sm text-slate-400">Your usage resets on <strong className="text-white">July 1, 2026</strong>.</div>
            <button className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition">View detailed logs →</button>
          </div>
        </div>

        {/* Billing Packages */}
        <div>
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
            <div>
              <h2 className="font-grotesk font-bold text-2xl text-white">Available Packages</h2>
              <p className="text-slate-400 text-sm mt-1">Upgrade to unlock production-grade security.</p>
            </div>
            
            {/* Toggle */}
            <div className="flex items-center bg-white/[0.04] p-1 rounded-xl border border-white/[0.08]">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${billingCycle === 'monthly' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:text-white'}`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition flex items-center gap-2 ${billingCycle === 'annual' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:text-white'}`}
              >
                Annual <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full uppercase tracking-wider border border-emerald-500/30">Save 20%</span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PACKAGES.map((pkg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`relative glass-card p-6 flex flex-col ${pkg.highlight ? 'border-indigo-500/40 neon-glow bg-indigo-950/10' : 'border-white/[0.08]'}`}
              >
                {pkg.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-[10px] font-bold tracking-widest uppercase rounded-full shadow-lg shadow-indigo-500/25 flex items-center gap-1.5">
                    <Crown className="w-3 h-3" /> Recommended
                  </div>
                )}
                
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${pkg.highlight ? 'bg-indigo-500/20 border border-indigo-500/30' : 'bg-white/[0.04] border border-white/10'}`}>
                    {pkg.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{pkg.name}</h3>
                  </div>
                </div>

                <div className="mb-2">
                  <span className="font-grotesk font-bold text-3xl text-white">{pkg.price}</span>
                  <span className="text-slate-500 text-sm font-medium">{pkg.period}</span>
                </div>
                <p className="text-slate-400 text-xs mb-6 h-8">{pkg.desc}</p>

                <div className="flex-1">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-3">Includes</div>
                  <ul className="space-y-3 mb-8">
                    {pkg.features.map((feat, j) => (
                      <li key={j} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {pkg.current ? (
                  <button disabled className="w-full py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 text-sm font-semibold flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" /> Current Plan
                  </button>
                ) : (
                  <button onClick={() => handleUpgrade(pkg.name)} className={`w-full py-2.5 rounded-xl text-sm font-semibold transition ${pkg.highlight ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white hover:from-indigo-400 hover:to-violet-400 shadow-lg shadow-indigo-500/25' : 'bg-white/[0.06] text-white hover:bg-white/10 border border-white/10'}`}>
                    Upgrade Plan
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="glass-card border border-white/[0.08] p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-slate-300" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Payment Method</h3>
              <p className="text-xs text-slate-400">Visa ending in 4242 (Expires 12/28)</p>
            </div>
          </div>
          <button onClick={() => setShowPaymentModal(true)} className="px-4 py-2 bg-white/[0.06] hover:bg-white/10 border border-white/10 text-white text-sm font-semibold rounded-lg transition">
            Update Method
          </button>
        </div>

      </div>

      {/* Upgrade Checkout Modal */}
      <AnimatePresence>
        {showUpgradeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-card border border-indigo-500/30 p-8 max-w-md w-full relative"
            >
              <button onClick={() => !loading && setShowUpgradeModal(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
              
              {!success ? (
                <>
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center mb-6">
                    <Shield className="w-6 h-6 text-indigo-400" />
                  </div>
                  <h3 className="font-grotesk font-bold text-2xl text-white mb-2">Upgrade to {showUpgradeModal}</h3>
                  <p className="text-slate-400 text-sm mb-6">You will be billed immediately. Pro-rated charges will apply.</p>
                  
                  <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4 mb-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-300">Subtotal</span>
                      <span className="text-white font-medium">{billingCycle === 'annual' ? '$4,790.00' : '$499.00'}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-4">
                      <span className="text-slate-300">Tax</span>
                      <span className="text-white font-medium">$0.00</span>
                    </div>
                    <div className="h-px bg-white/10 mb-4" />
                    <div className="flex justify-between items-center">
                      <span className="text-white font-semibold">Total Due Today</span>
                      <span className="text-indigo-400 font-bold text-lg">{billingCycle === 'annual' ? '$4,790.00' : '$499.00'}</span>
                    </div>
                  </div>

                  <button
                    onClick={simulateCheckout}
                    disabled={loading}
                    className="w-full btn-primary justify-center py-3 text-sm flex items-center gap-2"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4"/>
                          <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                        </svg>
                        Processing Payment...
                      </span>
                    ) : (
                      'Confirm Upgrade'
                    )}
                  </button>
                  <p className="text-center text-[10px] text-slate-500 mt-4 flex items-center justify-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Secure checkout powered by Stripe
                  </p>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="font-grotesk font-bold text-2xl text-white mb-2">Upgrade Successful!</h3>
                  <p className="text-slate-400 text-sm">Your account has been upgraded.</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Update Payment Method Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-card border border-indigo-500/30 p-8 max-w-md w-full relative"
            >
              <button onClick={() => !loading && setShowPaymentModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
              
              {!success ? (
                <>
                  <h3 className="font-grotesk font-bold text-xl text-white mb-6">Update Payment Method</h3>
                  
                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-2 block">Card Number</label>
                      <input type="text" placeholder="•••• •••• •••• 4242" className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-2 block">Expiry</label>
                        <input type="text" placeholder="MM/YY" className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50" />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-2 block">CVC</label>
                        <input type="text" placeholder="123" className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-2 block">Name on Card</label>
                      <input type="text" placeholder="John Doe" className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-slate-600 outline-none focus:border-indigo-500/50" />
                    </div>
                  </div>

                  <button
                    onClick={simulateCheckout}
                    disabled={loading}
                    className="w-full btn-primary justify-center py-3 text-sm flex items-center gap-2"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4"/>
                          <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                        </svg>
                        Saving...
                      </span>
                    ) : (
                      'Save Payment Method'
                    )}
                  </button>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="font-grotesk font-bold text-2xl text-white mb-2">Method Updated</h3>
                  <p className="text-slate-400 text-sm">Your new payment method has been saved.</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
