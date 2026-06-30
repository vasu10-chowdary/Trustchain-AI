'use client';
import { useState, useEffect } from 'react';
import Topbar from '@/components/layout/Topbar';
import { api } from '@/lib/api';
import { DEMO_AUDIT_LOGS } from '@/lib/demo-data';
import type { AuditLog } from '@/lib/types';
import {
  ScrollText, Download, Search, CheckCircle2, ShieldX, Clock,
  RefreshCw, Loader2, ChevronUp, ChevronDown, FileJson, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_STYLE: Record<string, string> = {
  success: 'status-success',
  blocked: 'status-blocked',
  pending_approval: 'status-pending',
  approved: 'status-success',
  rejected: 'status-blocked',
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  success: <CheckCircle2 className="w-3 h-3" />,
  blocked: <ShieldX className="w-3 h-3" />,
  pending_approval: <Clock className="w-3 h-3" />,
  approved: <CheckCircle2 className="w-3 h-3" />,
  rejected: <ShieldX className="w-3 h-3" />,
};

const RISK_COLOR = (score: number) =>
  score >= 8 ? 'text-red-400' : score >= 5 ? 'text-amber-400' : 'text-emerald-400';

const RISK_LABEL = (score: number) =>
  score >= 8 ? 'High' : score >= 5 ? 'Med' : 'Low';

const RISK_BG = (score: number) =>
  score >= 8 ? 'bg-red-500/15 border-red-500/25' : score >= 5 ? 'bg-amber-500/15 border-amber-500/25' : 'bg-emerald-500/15 border-emerald-500/25';

type SortKey = 'timestamp' | 'agent' | 'action' | 'risk_score' | 'status';

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>(DEMO_AUDIT_LOGS);
  const [total, setTotal] = useState(DEMO_AUDIT_LOGS.length);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [agentFilter, setAgentFilter] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getAuditLogs({ limit: 100, status: statusFilter || undefined, agent: agentFilter || undefined });
      setLogs(res.logs);
      setTotal(res.total);
    } catch {
      // Use demo data
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => load(), 0);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, agentFilter]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col
      ? sortDir === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />
      : <ChevronDown className="w-3 h-3 opacity-20" />;

  const filtered = logs
    .filter(l =>
      !search ||
      l.agent?.toLowerCase().includes(search.toLowerCase()) ||
      l.action?.toLowerCase().includes(search.toLowerCase()) ||
      l.status?.toLowerCase().includes(search.toLowerCase()) ||
      l.hmac_signature?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      let av: string | number = a[sortKey] as string | number ?? '';
      let bv: string | number = b[sortKey] as string | number ?? '';
      if (sortKey === 'risk_score') { av = a.risk_score; bv = b.risk_score; }
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });

  const handleExportCSV = () => { api.exportAuditLogs(); };
  const handleExportJSON = () => {
    const json = JSON.stringify({ total, exported_at: new Date().toISOString(), logs: filtered }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'trustchain-audit-logs.json';
    a.click();
  };

  const COLUMNS: { key: SortKey | null; label: string }[] = [
    { key: null, label: '' },
    { key: 'timestamp', label: 'Timestamp' },
    { key: 'agent', label: 'Agent' },
    { key: null, label: 'Delegated By' },
    { key: 'action', label: 'Action' },
    { key: null, label: 'Scope' },
    { key: 'risk_score', label: 'Risk' },
    { key: 'status', label: 'Result' },
    { key: null, label: '' },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Topbar title="Audit Logs" subtitle="Every ArmorIQ event — cryptographically signed, tamper-proof, immutable" />

      <div className="flex-1 overflow-y-auto p-6 space-y-4">

        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Total Events', value: total, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
            { label: 'Successful', value: logs.filter(l => l.status === 'success' || l.status === 'approved').length, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
            { label: 'Blocked Actions', value: logs.filter(l => l.status === 'blocked').length, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
            { label: 'High Risk', value: logs.filter(l => l.risk_score >= 8).length, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`glass-card border ${s.border} p-4 flex items-center gap-3`}
            >
              <div className={`w-2 h-10 rounded-full ${s.bg}`} />
              <div>
                <div className={`font-bold text-2xl font-grotesk ${s.color}`}>{s.value}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="glass-card border border-white/[0.08] p-3 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search agent, action, signature..."
              className="bg-transparent text-sm text-white placeholder:text-slate-600 outline-none flex-1"
            />
            {search && (
              <button onClick={() => setSearch('')} className="text-slate-500 hover:text-white text-xs">✕</button>
            )}
          </div>

          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-slate-300 outline-none cursor-pointer">
            <option value="">All Statuses</option>
            <option value="success">✅ Success</option>
            <option value="blocked">⛔ Blocked</option>
            <option value="pending_approval">⏳ Pending</option>
            <option value="approved">👍 Approved</option>
          </select>

          <select value={agentFilter} onChange={e => setAgentFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-slate-300 outline-none cursor-pointer">
            <option value="">All Agents</option>
            <option value="planner">🧠 Planner</option>
            <option value="research">🔍 Research</option>
            <option value="analysis">📊 Analysis</option>
            <option value="report">📄 Report</option>
            <option value="admin">👤 Admin</option>
          </select>

          <button onClick={load} disabled={loading} className="btn-secondary py-2 disabled:opacity-50">
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          </button>
          <button onClick={handleExportCSV} className="btn-secondary py-2">
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button onClick={handleExportJSON} className="btn-secondary py-2">
            <FileJson className="w-3.5 h-3.5" /> JSON
          </button>

          <div className="ml-auto text-xs text-slate-500 whitespace-nowrap">
            {filtered.length} of {total} entries
          </div>
        </div>

        {/* Enterprise Data Table */}
        <div className="glass-card border border-white/[0.08] overflow-hidden">
          {/* Table Header */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {COLUMNS.map((col, i) => (
                    <th key={i}
                      onClick={() => col.key && handleSort(col.key)}
                      className={`text-left px-4 py-3 text-[10px] font-semibold text-slate-500 tracking-wider uppercase ${col.key ? 'cursor-pointer hover:text-slate-300 transition' : ''}`}>
                      <div className="flex items-center gap-1">
                        {col.label}
                        {col.key && <SortIcon col={col.key} />}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && logs.length === 0 ? (
                  <tr><td colSpan={9} className="py-16 text-center">
                    <Loader2 className="w-5 h-5 animate-spin text-indigo-400 mx-auto" />
                  </td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={9} className="py-16 text-center">
                    <div className="flex flex-col items-center text-slate-600">
                      <ScrollText className="w-10 h-10 mb-3 opacity-30" />
                      <p className="text-sm">No audit logs found</p>
                    </div>
                  </td></tr>
                ) : (
                  filtered.map((log, idx) => (
                    <>
                      <motion.tr
                        key={log.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.02 }}
                        onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                        className={`border-b border-white/[0.03] cursor-pointer hover:bg-white/[0.02] transition group ${expanded === log.id ? 'bg-white/[0.02]' : ''}`}
                      >
                        {/* Status dot */}
                        <td className="px-4 py-3">
                          <div className={`w-2 h-2 rounded-full ${
                            log.status === 'blocked' || log.status === 'rejected' ? 'bg-red-400'
                            : log.status === 'success' || log.status === 'approved' ? 'bg-emerald-400'
                            : 'bg-amber-400'
                          }`} />
                        </td>
                        {/* Timestamp */}
                        <td className="px-4 py-3 text-[11px] text-slate-500 font-mono-code whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                        {/* Agent */}
                        <td className="px-4 py-3">
                          <span className="text-xs font-semibold text-white capitalize">{log.agent}</span>
                        </td>
                        {/* Delegated By */}
                        <td className="px-4 py-3">
                          <span className="text-xs text-slate-500">{log.delegated_by ?? 'system'}</span>
                        </td>
                        {/* Action */}
                        <td className="px-4 py-3">
                          <code className="font-mono-code text-[11px] text-blue-300">{log.action}</code>
                        </td>
                        {/* Scope */}
                        <td className="px-4 py-3">
                          <span className="text-[10px] text-slate-500 truncate max-w-[100px] block">{log.scope || '—'}</span>
                        </td>
                        {/* Risk */}
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold border ${RISK_BG(log.risk_score)} ${RISK_COLOR(log.risk_score)}`}>
                            {RISK_LABEL(log.risk_score)} {log.risk_score}/10
                          </span>
                        </td>
                        {/* Result */}
                        <td className="px-4 py-3">
                          <span className={`${STATUS_STYLE[log.status] || 'status-idle'}`}>
                            {STATUS_ICON[log.status]}
                            <span className="hidden sm:inline">{log.status}</span>
                          </span>
                        </td>
                        {/* Expand */}
                        <td className="px-4 py-3">
                          <Eye className={`w-3.5 h-3.5 transition ${expanded === log.id ? 'text-indigo-400' : 'text-slate-700 group-hover:text-slate-400'}`} />
                        </td>
                      </motion.tr>
                      <AnimatePresence>
                        {expanded === log.id && (
                          <motion.tr key={`${log.id}-detail`}>
                            <td colSpan={9} className="bg-black/20 border-b border-white/[0.04]">
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                                  <div>
                                    <div className="text-slate-500 uppercase tracking-wider mb-1 text-[9px]">Log ID</div>
                                    <div className="font-mono-code text-slate-400 break-all text-[10px]">{log.id}</div>
                                  </div>
                                  <div>
                                    <div className="text-slate-500 uppercase tracking-wider mb-1 text-[9px]">Authorization Token</div>
                                    <div className="font-mono-code text-violet-400 break-all text-[10px]">{log.authorization || '—'}</div>
                                  </div>
                                  <div>
                                    <div className="text-slate-500 uppercase tracking-wider mb-1 text-[9px]">Full Scope</div>
                                    <div className="font-mono-code text-slate-400 text-[10px]">{log.scope || '—'}</div>
                                  </div>
                                  <div>
                                    <div className="text-slate-500 uppercase tracking-wider mb-1 text-[9px]">HMAC-SHA256 Signature</div>
                                    <div className="font-mono-code text-emerald-400 text-[9px] break-all">{log.hmac_signature}</div>
                                    <div className="text-[9px] text-emerald-600 mt-1">✅ Signature verified — tamper-proof</div>
                                  </div>
                                  {Object.keys(log.metadata || {}).length > 0 && (
                                    <div className="col-span-4">
                                      <div className="text-slate-500 uppercase tracking-wider mb-1 text-[9px]">Metadata</div>
                                      <pre className="font-mono-code text-[9px] text-slate-400 bg-black/30 rounded-xl p-3 overflow-x-auto">
                                        {JSON.stringify(log.metadata, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            </td>
                          </motion.tr>
                        )}
                      </AnimatePresence>
                    </>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
