'use client';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, FastForward } from 'lucide-react';

interface ReplayControlsProps {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepForward?: () => void;
}

export default function ReplayControls({
  isPlaying,
  currentStep,
  totalSteps,
  onPlay,
  onPause,
  onReset,
  onStepForward,
}: ReplayControlsProps) {
  const progress = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card border border-indigo-500/20 p-4"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
        <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Replay Mode</span>
        <span className="ml-auto text-[10px] text-slate-500 font-mono-code">
          Step {currentStep} / {totalSteps}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden mb-3">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={onReset}
          className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.1] transition"
          title="Reset"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={isPlaying ? onPause : onPlay}
          className="w-11 h-11 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 flex items-center justify-center text-white hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/30 transition"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying
            ? <Pause className="w-4 h-4" />
            : <Play className="w-4 h-4 ml-0.5" />
          }
        </button>

        {onStepForward && (
          <button
            onClick={onStepForward}
            disabled={isPlaying || currentStep >= totalSteps}
            className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.1] transition disabled:opacity-30 disabled:cursor-not-allowed"
            title="Step Forward"
          >
            <FastForward className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {progress === 100 && !isPlaying && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-3 text-center text-[10px] text-emerald-400"
        >
          ✓ Replay complete — pipeline fully verified
        </motion.div>
      )}
    </motion.div>
  );
}
