'use client';
import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';

interface TrustScoreGaugeProps {
  score: number;
  size?: number;
  label?: string;
  color?: string;
  showNumber?: boolean;
}

export default function TrustScoreGauge({
  score,
  size = 80,
  label,
  color,
  showNumber = true,
}: TrustScoreGaugeProps) {
  const motionScore = useMotionValue(0);
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = useTransform(
    motionScore,
    [0, 100],
    [circumference, circumference - (circumference * score) / 100]
  );

  useEffect(() => {
    const controls = animate(motionScore, score, { duration: 1.2, ease: 'easeOut' });
    return controls.stop;
  }, [score, motionScore]);

  const getColor = () => {
    if (color) return color;
    if (score >= 95) return '#10b981'; // emerald
    if (score >= 80) return '#3b82f6'; // blue
    if (score >= 60) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  const strokeColor = getColor();

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={6}
          />
          {/* Progress */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ strokeDashoffset }}
            filter={`drop-shadow(0 0 6px ${strokeColor}80)`}
          />
        </svg>
        {showNumber && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-grotesk font-bold text-sm" style={{ color: strokeColor }}>
              {score}%
            </span>
          </div>
        )}
      </div>
      {label && (
        <span className="text-[10px] text-slate-500 uppercase tracking-wider text-center">{label}</span>
      )}
    </div>
  );
}
