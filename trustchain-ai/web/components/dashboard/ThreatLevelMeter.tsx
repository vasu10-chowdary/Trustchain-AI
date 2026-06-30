'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, TrendingDown, TrendingUp } from 'lucide-react';

interface ThreatLevelMeterProps {
  blockedActions?: number;
  securityScore?: number;
}

const THREAT_LEVELS = [
  { max: 20, label: 'SECURE', color: '#10b981', glow: 'rgba(16,185,129,0.4)', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400' },
  { max: 50, label: 'GUARDED', color: '#3b82f6', glow: 'rgba(59,130,246,0.4)', bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400' },
  { max: 75, label: 'ELEVATED', color: '#f59e0b', glow: 'rgba(245,158,11,0.4)', bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400' },
  { max: 100, label: 'HIGH RISK', color: '#ef4444', glow: 'rgba(239,68,68,0.5)', bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400' },
];

function getThreatLevel(score: number) {
  return THREAT_LEVELS.find(t => score <= t.max) ?? THREAT_LEVELS[THREAT_LEVELS.length - 1];
}

// Radial gauge arc using SVG
function RadialGauge({ percent, color, glow }: { percent: number; color: string; glow: string }) {
  const r = 54;
  const cx = 70;
  const cy = 70;
  const startAngle = -220;
  const endAngle = 40;
  const totalAngle = endAngle - startAngle;
  const fillAngle = startAngle + (percent / 100) * totalAngle;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcPath = (angleStart: number, angleEnd: number) => {
    const x1 = cx + r * Math.cos(toRad(angleStart));
    const y1 = cy + r * Math.sin(toRad(angleStart));
    const x2 = cx + r * Math.cos(toRad(angleEnd));
    const y2 = cy + r * Math.sin(toRad(angleEnd));
    const large = angleEnd - angleStart > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };

  return (
    <svg viewBox="0 0 140 110" className="w-full max-w-[180px]">
      <defs>
        <filter id="gauge-glow">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* Track */}
      <path d={arcPath(startAngle, endAngle)} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" strokeLinecap="round" />
      {/* Fill */}
      <path
        d={arcPath(startAngle, fillAngle)}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        filter="url(#gauge-glow)"
        style={{ transition: 'd 1s ease, stroke 0.8s ease' }}
      />
      {/* Center dot */}
      <circle cx={cx} cy={cy} r="6" fill={color} opacity="0.8" filter="url(#gauge-glow)" />
      {/* Tick marks */}
      {[0, 25, 50, 75, 100].map((v) => {
        const angle = startAngle + (v / 100) * totalAngle;
        const inner = 42;
        const outer = 50;
        const x1 = cx + inner * Math.cos(toRad(angle));
        const y1 = cy + inner * Math.sin(toRad(angle));
        const x2 = cx + outer * Math.cos(toRad(angle));
        const y2 = cy + outer * Math.sin(toRad(angle));
        return <line key={v} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeLinecap="round" />;
      })}
    </svg>
  );
}

const THREAT_TICKER = [
  'JWT token issued → planner:scope=plan:create',
  'HMAC-SHA256 signature verified',
  'ArmorIQ intercepted: db:delete → BLOCKED',
  'Delegation chain: planner → research (JWT)',
  'Audit log entry cryptographically signed',
  'Human approval requested for network:post',
  'Zero-trust policy enforced: no implicit trust',
  'Research agent: web:search authorized',
  'analysis:data:summarize → ALLOWED',
  'Policy engine: BLOCKED_SCOPE_ACTIONS matched',
];

export default function ThreatLevelMeter({ blockedActions = 0, securityScore = 100 }: ThreatLevelMeterProps) {
  const threatPercent = Math.min(100, Math.max(0, (blockedActions / 10) * 100));
  const level = getThreatLevel(threatPercent);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [displayScore, setDisplayScore] = useState(securityScore);

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIdx(i => (i + 1) % THREAT_TICKER.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let start = displayScore;
    const target = securityScore;
    const diff = target - start;
    const steps = 20;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setDisplayScore(Math.round(start + (diff * step) / steps));
      if (step >= steps) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, [securityScore]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card border ${level.border} p-5 relative overflow-hidden`}
    >
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 0%, ${level.glow} 0%, transparent 70%)` }} />

      <div className="relative">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Shield className={`w-4 h-4 ${level.text}`} />
          <span className="font-semibold text-white text-sm">Threat Level</span>
          <span className={`ml-auto text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full ${level.bg} ${level.text}`}>
            {level.label}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Gauge */}
          <div className="flex-shrink-0 flex flex-col items-center">
            <RadialGauge percent={threatPercent} color={level.color} glow={level.glow} />
            <div className={`text-xl font-bold font-grotesk ${level.text} -mt-4`}>
              {Math.round(threatPercent)}%
            </div>
            <div className="text-[9px] text-slate-600 mt-0.5">threat score</div>
          </div>

          {/* Stats */}
          <div className="flex-1 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Security Score</span>
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                <span className="text-sm font-bold text-emerald-400">{displayScore}%</span>
              </div>
            </div>
            <div className="w-full h-1 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${level.color}, ${level.color}aa)` }}
                animate={{ width: `${displayScore}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Blocked Actions</span>
              <div className="flex items-center gap-1">
                {blockedActions > 0 ? <TrendingDown className="w-3 h-3 text-red-400" /> : null}
                <span className={`text-sm font-bold ${blockedActions > 0 ? 'text-red-400' : 'text-slate-500'}`}>
                  {blockedActions}
                </span>
              </div>
            </div>

            {/* Live ticker */}
            <div className={`rounded-lg px-2.5 py-1.5 ${level.bg} border ${level.border} overflow-hidden`}>
              <div className="text-[8px] text-slate-600 mb-0.5 uppercase tracking-wider">ArmorIQ live feed</div>
              <motion.div
                key={tickerIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className={`text-[9px] font-mono truncate ${level.text}`}
              >
                › {THREAT_TICKER[tickerIdx]}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
