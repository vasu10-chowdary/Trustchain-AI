'use client';
import { useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
  type Node,
  type Edge,
  type Connection,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { AgentStatus, Job } from '@/lib/types';

const STATUS_COLORS: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  idle:             { bg: '#1e293b', border: '#334155', text: '#94a3b8', glow: 'none' },
  running:          { bg: '#1e3a5f', border: '#3b82f6', text: '#93c5fd', glow: '0 0 20px rgba(59,130,246,0.5)' },
  completed:        { bg: '#064e3b', border: '#10b981', text: '#6ee7b7', glow: '0 0 20px rgba(16,185,129,0.4)' },
  blocked:          { bg: '#450a0a', border: '#ef4444', text: '#fca5a5', glow: '0 0 20px rgba(239,68,68,0.5)' },
  waiting_approval: { bg: '#451a03', border: '#f59e0b', text: '#fcd34d', glow: '0 0 20px rgba(245,158,11,0.4)' },
  error:            { bg: '#450a0a', border: '#dc2626', text: '#f87171', glow: 'none' },
};

const STATUS_LABELS: Record<string, string> = {
  idle: '●  Waiting',
  running: '⚡ Running',
  completed: '✓  Done',
  blocked: '⛔ Blocked',
  waiting_approval: '⏳ Approval',
  error: '✕  Error',
};

const AGENT_META: Record<string, { icon: string; role: string }> = {
  user:     { icon: '👤', role: 'Initiator' },
  planner:  { icon: '🧠', role: 'Orchestrator' },
  research: { icon: '🔍', role: 'Data Gatherer' },
  analysis: { icon: '📊', role: 'Analyst' },
  report:   { icon: '📄', role: 'Generator' },
};

function AgentNode({ data }: { data: { label: string; status: AgentStatus; icon: string; role: string; action?: string; scope?: string[] } }) {
  const col = STATUS_COLORS[data.status] ?? STATUS_COLORS.idle;
  return (
    <div
      className="rounded-2xl border-2 p-3 min-w-[140px] text-center transition-all duration-500"
      style={{
        background: col.bg,
        borderColor: col.border,
        boxShadow: col.glow,
      }}
    >
      <div className="text-2xl mb-1">{data.icon}</div>
      <div className="font-grotesk font-bold text-white text-xs capitalize">{data.label}</div>
      <div className="text-[9px] text-slate-500 mb-1.5">{data.role}</div>
      <div className={`text-[9px] font-semibold px-2 py-0.5 rounded-full inline-block`} style={{ color: col.text, background: `${col.border}20` }}>
        {STATUS_LABELS[data.status] ?? '● Waiting'}
      </div>
      {data.action && (
        <div className="text-[8px] text-slate-500 mt-1 truncate max-w-[130px] font-mono-code">{data.action}</div>
      )}
      {data.status === 'running' && (
        <div className="mt-1.5 h-0.5 rounded-full overflow-hidden bg-slate-700">
          <div className="h-full bg-blue-400 animate-[loading_1.5s_ease-in-out_infinite]" style={{ width: '60%', animation: 'pulse 1.5s ease-in-out infinite' }} />
        </div>
      )}
    </div>
  );
}

const nodeTypes = { agent: AgentNode };

function buildNodes(agentStatuses: Record<string, AgentStatus>, agentActions: Record<string, string>): Node[] {
  return [
    {
      id: 'user',
      type: 'agent',
      position: { x: 260, y: 20 },
      data: { label: 'You (User)', status: 'completed' as AgentStatus, ...AGENT_META.user },
    },
    {
      id: 'planner',
      type: 'agent',
      position: { x: 260, y: 140 },
      data: { label: 'Planner', status: agentStatuses.planner ?? 'idle', ...AGENT_META.planner, action: agentActions.planner },
    },
    {
      id: 'research',
      type: 'agent',
      position: { x: 80, y: 280 },
      data: { label: 'Research', status: agentStatuses.research ?? 'idle', ...AGENT_META.research, action: agentActions.research },
    },
    {
      id: 'analysis',
      type: 'agent',
      position: { x: 440, y: 280 },
      data: { label: 'Analysis', status: agentStatuses.analysis ?? 'idle', ...AGENT_META.analysis, action: agentActions.analysis },
    },
    {
      id: 'report',
      type: 'agent',
      position: { x: 260, y: 420 },
      data: { label: 'Report', status: agentStatuses.report ?? 'idle', ...AGENT_META.report, action: agentActions.report },
    },
  ];
}

function buildEdges(agentStatuses: Record<string, AgentStatus>): Edge[] {
  const getEdgeStyle = (from: string, to: string) => {
    const toStatus = agentStatuses[to] ?? 'idle';
    const color = toStatus === 'completed' ? '#10b981'
      : toStatus === 'running' ? '#3b82f6'
      : toStatus === 'blocked' ? '#ef4444'
      : '#334155';
    return {
      stroke: color,
      strokeWidth: 2,
      strokeDasharray: toStatus === 'running' ? '6 3' : '0',
    };
  };

  const makeLabelStyle = () => ({
    fill: '#6366f1',
    fontSize: 9,
    fontFamily: 'JetBrains Mono',
    fontWeight: 600,
  });

  return [
    {
      id: 'user-planner',
      source: 'user',
      target: 'planner',
      label: 'request',
      labelStyle: makeLabelStyle(),
      style: getEdgeStyle('user', 'planner'),
      markerEnd: { type: MarkerType.ArrowClosed, color: '#334155' },
      animated: agentStatuses.planner === 'running',
    },
    {
      id: 'planner-research',
      source: 'planner',
      target: 'research',
      label: 'delegate (JWT)',
      labelStyle: makeLabelStyle(),
      style: getEdgeStyle('planner', 'research'),
      markerEnd: { type: MarkerType.ArrowClosed, color: '#6366f1' },
      animated: agentStatuses.research === 'running',
    },
    {
      id: 'planner-analysis',
      source: 'planner',
      target: 'analysis',
      label: 'delegate (JWT)',
      labelStyle: makeLabelStyle(),
      style: getEdgeStyle('planner', 'analysis'),
      markerEnd: { type: MarkerType.ArrowClosed, color: '#6366f1' },
      animated: agentStatuses.analysis === 'running',
    },
    {
      id: 'research-report',
      source: 'research',
      target: 'report',
      label: 'findings',
      labelStyle: makeLabelStyle(),
      style: getEdgeStyle('research', 'report'),
      markerEnd: { type: MarkerType.ArrowClosed, color: '#334155' },
      animated: agentStatuses.report === 'running',
    },
    {
      id: 'analysis-report',
      source: 'analysis',
      target: 'report',
      label: 'insights',
      labelStyle: makeLabelStyle(),
      style: getEdgeStyle('analysis', 'report'),
      markerEnd: { type: MarkerType.ArrowClosed, color: '#334155' },
      animated: agentStatuses.report === 'running',
    },
  ];
}

interface DelegationGraphProps {
  job?: Job | null;
  onNodeClick?: (agentName: string) => void;
}

export default function DelegationGraph({ job, onNodeClick }: DelegationGraphProps) {
  const agentStatuses: Record<string, AgentStatus> = {};
  const agentActions: Record<string, string> = {};

  job?.agents?.forEach(a => {
    agentStatuses[a.name] = a.status;
    if (a.current_action) agentActions[a.name] = a.current_action;
  });

  const initialNodes = buildNodes(agentStatuses, agentActions);
  const initialEdges = buildEdges(agentStatuses);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    setNodes(buildNodes(agentStatuses, agentActions));
    setEdges(buildEdges(agentStatuses));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job]);

  const onConnect = useCallback(
    (params: Connection) => setEdges(eds => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div style={{ height: 540, background: 'transparent' }} className="rounded-2xl overflow-hidden border border-white/[0.06]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        attributionPosition="bottom-left"
        colorMode="dark"
        onNodeClick={(_, node) => onNodeClick?.(node.id)}
        proOptions={{ hideAttribution: true }}
        style={{ background: 'rgba(3,7,18,0.6)' }}
      >
        <Background color="rgba(99,102,241,0.06)" gap={32} size={1} />
      </ReactFlow>
    </div>
  );
}
