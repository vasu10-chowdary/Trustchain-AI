'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ShieldX, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'blocked' | 'approved';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

let _addToast: ((t: Omit<ToastMessage, 'id'>) => void) | null = null;

export function toast(t: Omit<ToastMessage, 'id'>) {
  _addToast?.(t);
}

const CONFIG: Record<ToastType, { icon: React.ReactNode; bg: string; border: string; accent: string }> = {
  success: {
    icon: <CheckCircle2 className="w-4 h-4" />,
    bg: 'bg-emerald-950/90',
    border: 'border-emerald-500/40',
    accent: 'text-emerald-400',
  },
  error: {
    icon: <ShieldX className="w-4 h-4" />,
    bg: 'bg-red-950/90',
    border: 'border-red-500/40',
    accent: 'text-red-400',
  },
  warning: {
    icon: <AlertTriangle className="w-4 h-4" />,
    bg: 'bg-amber-950/90',
    border: 'border-amber-500/40',
    accent: 'text-amber-400',
  },
  info: {
    icon: <Info className="w-4 h-4" />,
    bg: 'bg-blue-950/90',
    border: 'border-blue-500/40',
    accent: 'text-blue-400',
  },
  blocked: {
    icon: <ShieldX className="w-4 h-4" />,
    bg: 'bg-red-950/95',
    border: 'border-red-500/60',
    accent: 'text-red-400',
  },
  approved: {
    icon: <CheckCircle2 className="w-4 h-4" />,
    bg: 'bg-emerald-950/95',
    border: 'border-emerald-500/60',
    accent: 'text-emerald-400',
  },
};

export function ToastProvider() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((t: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { ...t, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(x => x.id !== id));
    }, t.duration ?? 4000);
  }, []);

  useEffect(() => {
    _addToast = addToast;
    return () => { _addToast = null; };
  }, [addToast]);

  const dismiss = (id: string) => setToasts(prev => prev.filter(x => x.id !== id));

  return (
    <div className="fixed top-4 right-4 z-[200] flex flex-col gap-2 pointer-events-none" style={{ maxWidth: 380 }}>
      <AnimatePresence>
        {toasts.map(t => {
          const cfg = CONFIG[t.type];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 80, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className={`pointer-events-auto w-full flex items-start gap-3 px-4 py-3.5 rounded-2xl border backdrop-blur-2xl shadow-2xl ${cfg.bg} ${cfg.border}`}
            >
              <span className={`mt-0.5 flex-shrink-0 ${cfg.accent}`}>{cfg.icon}</span>
              <div className="flex-1 min-w-0">
                <div className={`font-semibold text-sm ${cfg.accent}`}>{t.title}</div>
                {t.message && (
                  <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">{t.message}</div>
                )}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="flex-shrink-0 text-slate-600 hover:text-slate-300 transition p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
