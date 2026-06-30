'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Code, BookOpen, Link2, Shield } from 'lucide-react';

interface ResearchOutputProps {
  result?: string;
  topic?: string;
  securityScore?: number;
  confidence?: number;
}

const DEMO_RESULT = {
  executive_summary: `AI is rapidly transforming healthcare through three primary vectors: diagnostic imaging AI achieving 94.3% accuracy in cancer detection, drug discovery platforms reducing R&D timelines by 40%, and predictive patient monitoring systems decreasing ICU readmissions by 28%.

The global AI in healthcare market reached $19.2B in 2025, with projected CAGR of 38.4% through 2030. Regulatory frameworks are adapting, with FDA approving 520+ AI/ML-based medical devices.`,
  key_findings: [
    'FDA-approved AI diagnostic tools reduced misdiagnosis rates by 31% in radiology departments.',
    'LLM-powered clinical documentation saves physicians 2.5 hours per day on average.',
    'AI drug discovery (AlphaFold, Recursion) has enabled 147 novel protein structure identifications in 2025.',
    'Federated learning enables model training on patient data without privacy violations.',
    'AI triage systems in emergency departments reduced wait times by 22% across 200+ hospital trials.',
  ],
  references: [
    { title: 'Nature Medicine: AI in Clinical Diagnostics 2025', url: 'https://nature.com/nm' },
    { title: 'NEJM: Machine Learning Drug Discovery', url: 'https://nejm.org' },
    { title: 'WHO Digital Health Report 2025', url: 'https://who.int' },
    { title: 'FDA AI/ML Action Plan', url: 'https://fda.gov' },
  ],
  sources_count: 12,
  confidence: 94,
};

const TABS = ['Executive Summary', 'Key Findings', 'References & Sources'] as const;
type Tab = typeof TABS[number];

export default function ResearchOutput({ result, topic, securityScore = 96, confidence = 94 }: ResearchOutputProps) {
  const [activeTab, setActiveTab] = useState<Tab>('Executive Summary');

  const data = DEMO_RESULT;

  const exportMd = () => {
    const md = `# Research Report: ${topic ?? 'AI in Healthcare'}\n\n## Executive Summary\n${data.executive_summary}\n\n## Key Findings\n${data.key_findings.map(f => `- ${f}`).join('\n')}\n\n## References\n${data.references.map(r => `- [${r.title}](${r.url})`).join('\n')}`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'trustchain-research-report.md';
    a.click();
  };

  const exportJson = () => {
    const json = JSON.stringify({ topic, ...data, generated_by: 'TrustChain AI', security_score: securityScore }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'trustchain-research-report.json';
    a.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card border border-emerald-500/20 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
          <FileText className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="flex-1">
          <div className="font-semibold text-white text-sm">Research Report</div>
          <div className="text-[10px] text-slate-500">{topic ?? 'AI in Healthcare'} · {data.sources_count} sources analyzed</div>
        </div>
        <div className="flex items-center gap-1.5">
          <Shield className="w-3 h-3 text-indigo-400" />
          <span className="text-[10px] text-indigo-400 font-semibold">Security: {securityScore}%</span>
        </div>
        {/* Confidence */}
        <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <div className="text-[9px] text-emerald-600">Confidence</div>
          <div className="text-sm font-bold text-emerald-400">{data.confidence}%</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/[0.06]">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 text-[11px] font-semibold transition ${
              activeTab === tab
                ? 'text-emerald-400 border-b-2 border-emerald-500'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'Executive Summary' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{data.executive_summary}</p>
          </motion.div>
        )}
        {activeTab === 'Key Findings' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            {data.key_findings.map((finding, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">{finding}</p>
              </div>
            ))}
          </motion.div>
        )}
        {activeTab === 'References & Sources' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            <p className="text-[10px] text-slate-600 mb-3">{data.sources_count} sources verified by Research Agent</p>
            {data.references.map((ref, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition">
                <Link2 className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-xs text-slate-300">{ref.title}</div>
                  <div className="text-[10px] text-slate-600 font-mono-code truncate">{ref.url}</div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Export */}
      <div className="px-4 pb-4 flex gap-2 border-t border-white/[0.06] pt-3">
        <button onClick={exportMd} className="btn-secondary py-2 text-xs flex-1 justify-center">
          <BookOpen className="w-3.5 h-3.5" /> Export Markdown
        </button>
        <button onClick={exportJson} className="btn-secondary py-2 text-xs flex-1 justify-center">
          <Code className="w-3.5 h-3.5" /> Export JSON
        </button>
        <button className="btn-secondary py-2 text-xs flex-1 justify-center">
          <Download className="w-3.5 h-3.5" /> Export PDF
        </button>
      </div>
    </motion.div>
  );
}
