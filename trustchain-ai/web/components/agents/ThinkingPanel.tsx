'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TypingText from '@/components/ui/TypingText';
import type { AgentStatus } from '@/lib/types';

const AGENT_THINKING: Record<string, Record<AgentStatus, string>> = {
  planner: {
    idle: 'Awaiting task assignment...',
    running: 'Analyzing the research request and determining optimal delegation strategy...',
    completed: 'Delegation plan executed. All agents dispatched with scoped tokens.',
    blocked: 'Delegation blocked — scope violation detected.',
    waiting_approval: 'Waiting for admin approval to proceed...',
    error: 'An error occurred during planning.',
  },
  research: {
    idle: 'Waiting for delegation token from Planner...',
    running: 'Searching research papers, journals, and web sources for relevant data...',
    completed: 'Research complete. 12 relevant sources identified and extracted.',
    blocked: '⛔ Attempted db:delete — ArmorIQ blocked this action. SCOPE_VIOLATION.',
    waiting_approval: 'Action suspended. Awaiting human admin approval...',
    error: 'Research pipeline error.',
  },
  analysis: {
    idle: 'Waiting for research data to analyze...',
    running: 'Processing documents with NLP. Identifying key patterns and insights...',
    completed: 'Analysis done. Confidence: 94%. Key findings compiled.',
    blocked: 'Action blocked by ArmorIQ.',
    waiting_approval: 'Awaiting approval...',
    error: 'Analysis error.',
  },
  report: {
    idle: 'Waiting for analysis results...',
    running: 'Generating executive summary and structuring final report...',
    completed: 'Report generated. PDF, Markdown, and JSON exports ready.',
    blocked: 'Report generation blocked.',
    waiting_approval: 'Awaiting approval...',
    error: 'Report generation error.',
  },
};

const AGENT_ICONS: Record<string, string> = {
  planner: '🧠',
  research: '🔍',
  analysis: '📊',
  report: '📄',
};

const AGENT_COLORS: Record<string, { border: string; text: string; bg: string }> = {
  planner:  { border: 'border-violet-500/30', text: 'text-violet-400',  bg: 'bg-violet-500/10' },
  research: { border: 'border-cyan-500/30',   text: 'text-cyan-400',    bg: 'bg-cyan-500/10' },
  analysis: { border: 'border-emerald-500/30',text: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  report:   { border: 'border-amber-500/30',  text: 'text-amber-400',   bg: 'bg-amber-500/10' },
};

interface AgentState {
  name: string;
  status: AgentStatus;
}

interface ThinkingPanelProps {
  agents: AgentState[];
  activeAgent?: string;
}

export default function ThinkingPanel({ agents, activeAgent }: ThinkingPanelProps) {
  const [textKeys, setTextKeys] = useState<Record<string, number>>({});

  // Force re-render of TypingText when status changes
  useEffect(() => {
    const updates: Record<string, number> = {};
    agents.forEach(a => {
      updates[a.name] = Date.now();
    });
    setTextKeys(updates);
  }, [agents.map(a => `${a.name}:${a.status}`).join(',')]);

  if (agents.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-slate-700 text-xs text-center">
        <p>Agents will appear here when the pipeline starts</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence>
        {agents.map((agent, idx) => {
          const col = AGENT_COLORS[agent.name] ?? { border: 'border-white/10', text: 'text-white', bg: 'bg-white/[0.04]' };
          const thoughts = AGENT_THINKING[agent.name] ?? {};
          const currentThought = thoughts[agent.status] ?? 'Processing...';
          const isActive = agent.status === 'running' || agent.status === 'waiting_approval' || agent.status === 'blocked';
          const isActiveAgent = activeAgent === agent.name || isActive;

          return (
            <motion.div
              key={agent.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className={`rounded-xl border p-3 transition-all duration-300 ${col.border} ${isActiveAgent ? col.bg : 'bg-white/[0.02]'}`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-base">{AGENT_ICONS[agent.name] ?? '🤖'}</span>
                <span className={`text-xs font-semibold capitalize ${isActiveAgent ? col.text : 'text-slate-500'}`}>
                  {agent.name} Agent
                </span>
                <span className="ml-auto">
                  {agent.status === 'running' && (
                    <span className="flex items-center gap-1 text-[9px] text-blue-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                      thinking
                    </span>
                  )}
                  {agent.status === 'completed' && (
                    <span className="text-[9px] text-emerald-400">✓ done</span>
                  )}
                  {agent.status === 'blocked' && (
                    <span className="text-[9px] text-red-400 animate-pulse">⛔ blocked</span>
                  )}
                  {agent.status === 'waiting_approval' && (
                    <span className="text-[9px] text-amber-400 animate-pulse">⏳ approval</span>
                  )}
                  {agent.status === 'idle' && (
                    <span className="text-[9px] text-slate-600">idle</span>
                  )}
                </span>
              </div>
              <div className={`text-[10px] leading-relaxed font-mono-code ${isActiveAgent ? 'text-slate-300' : 'text-slate-600'}`}>
                {isActiveAgent ? (
                  <TypingText
                    key={`${agent.name}-${textKeys[agent.name] ?? 0}`}
                    text={currentThought}
                    speed={25}
                    showCursor={agent.status === 'running'}
                  />
                ) : (
                  <span>{currentThought}</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
