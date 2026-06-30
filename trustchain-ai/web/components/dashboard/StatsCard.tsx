'use client';
import { type LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string; value: string | number; icon: LucideIcon;
  color: string; bg: string; border: string;
  change?: string; changeType?: 'up' | 'down' | 'neutral'; sub?: string;
}

export default function StatsCard({ title, value, icon: Icon, color, bg, border, change, changeType, sub }: StatsCardProps) {
  return (
    <div className={`glass-card p-5 border ${border} hover:border-white/20 transition-all duration-300 group`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-xs text-slate-500 font-semibold tracking-wider uppercase mb-1">{title}</div>
          <div className={`font-grotesk font-bold text-3xl ${color}`}>{value}</div>
        </div>
        <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
      </div>
      {(change || sub) && (
        <div className="flex items-center gap-2">
          {change && <span className={`text-xs font-semibold ${ changeType === 'up' ? 'text-emerald-400' : changeType === 'down' ? 'text-red-400' : 'text-slate-400' }`}>{changeType === 'up' ? '\u2191' : changeType === 'down' ? '\u2193' : ''} {change}</span>}
          {sub && <span className="text-xs text-slate-600">{sub}</span>}
        </div>
      )}
    </div>
  );
}
