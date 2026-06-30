'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield } from 'lucide-react';

// Predefined threat incidents with world map dot positions (SVG 0-1000 x 500 y space)
const INCIDENTS = [
  { id: 1, x: 810, y: 155, label: 'Tokyo · db:delete blocked' },
  { id: 2, x: 505, y: 140, label: 'London · network:post blocked' },
  { id: 3, x: 230, y: 165, label: 'New York · file:write blocked' },
  { id: 4, x: 540, y: 225, label: 'Dubai · api:admin blocked' },
  { id: 5, x: 750, y: 300, label: 'Singapore · sql:drop blocked' },
  { id: 6, x: 465, y: 190, label: 'Berlin · data:exfil blocked' },
  { id: 7, x: 290, y: 210, label: 'São Paulo · db:write blocked' },
  { id: 8, x: 615, y: 220, label: 'Mumbai · cmd:exec blocked' },
  { id: 9, x: 175, y: 185, label: 'Chicago · network:scan blocked' },
  { id: 10, x: 870, y: 340, label: 'Sydney · file:delete blocked' },
  { id: 11, x: 530, y: 150, label: 'Paris · api:key blocked' },
  { id: 12, x: 680, y: 175, label: 'Moscow · sys:exec blocked' },
];

function PulsingThreat({ x, y, label, delay }: { x: number; y: number; label: string; delay: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ cursor: 'pointer' }}
    >
      {/* Outer pulse ring */}
      <circle r="12" fill="none" stroke="rgba(239,68,68,0.3)" strokeWidth="1">
        <animate attributeName="r" values="6;16;6" dur={`${2 + delay * 0.3}s`} repeatCount="indefinite" begin={`${delay * 0.4}s`} />
        <animate attributeName="opacity" values="0.6;0;0.6" dur={`${2 + delay * 0.3}s`} repeatCount="indefinite" begin={`${delay * 0.4}s`} />
      </circle>
      {/* Inner dot */}
      <circle r="4" fill="rgba(239,68,68,0.9)" stroke="rgba(239,68,68,0.4)" strokeWidth="1.5">
        <animate attributeName="r" values="3;5;3" dur="1.5s" repeatCount="indefinite" begin={`${delay * 0.2}s`} />
      </circle>

      {/* Tooltip */}
      {hovered && (
        <g>
          <rect x="-60" y="-32" width="120" height="20" rx="4" fill="rgba(10,5,5,0.95)" stroke="rgba(239,68,68,0.4)" strokeWidth="0.5" />
          <text x="0" y="-19" textAnchor="middle" fill="#fca5a5" fontSize="8" fontFamily="monospace">{label}</text>
        </g>
      )}
    </g>
  );
}

export default function GlobalThreatMap() {
  const [visibleCount, setVisibleCount] = useState(3);
  const [totalBlocked, setTotalBlocked] = useState(847);

  useEffect(() => {
    // Gradually reveal incidents for wow effect
    const t = setTimeout(() => setVisibleCount(INCIDENTS.length), 2000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTotalBlocked(n => n + Math.floor(Math.random() * 3));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative glass-card border border-red-500/20 overflow-hidden">
      {/* Subtle red glow */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(239,68,68,0.06) 0%, transparent 70%)' }} />

      {/* Header */}
      <div className="flex items-center gap-3 px-5 pt-5 pb-3">
        <div className="w-8 h-8 rounded-xl bg-red-500/15 border border-red-500/25 flex items-center justify-center">
          <Shield className="w-4 h-4 text-red-400" />
        </div>
        <div>
          <div className="font-semibold text-white text-sm">Global Threat Map</div>
          <div className="text-[10px] text-slate-500">Real-time ArmorIQ interceptions worldwide</div>
        </div>
        <div className="ml-auto text-right">
          <div className="font-mono font-bold text-red-400 text-lg">{totalBlocked.toLocaleString()}</div>
          <div className="text-[9px] text-slate-600">actions blocked</div>
        </div>
      </div>

      {/* Map */}
      <div className="relative px-4 pb-4">
        <svg
          viewBox="0 0 1000 500"
          className="w-full rounded-xl"
          style={{ background: 'linear-gradient(180deg, rgba(3,7,18,0.8) 0%, rgba(10,5,20,0.9) 100%)' }}
        >
          {/* Subtle world map grid */}
          <defs>
            <pattern id="map-grid" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(99,102,241,0.04)" strokeWidth="0.5" />
            </pattern>
            {/* Latitude lines */}
          </defs>
          <rect width="1000" height="500" fill="url(#map-grid)" />

          {/* Simplified world continent outlines */}
          {/* North America */}
          <path d="M 120 100 L 200 90 L 280 120 L 310 160 L 290 220 L 250 250 L 210 240 L 160 200 L 130 160 Z"
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.15)" strokeWidth="0.8" />
          {/* South America */}
          <path d="M 220 260 L 280 255 L 300 280 L 310 340 L 280 400 L 250 420 L 220 400 L 200 360 L 210 300 Z"
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.15)" strokeWidth="0.8" />
          {/* Europe */}
          <path d="M 430 80 L 530 70 L 560 110 L 550 160 L 500 175 L 450 165 L 420 130 Z"
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.15)" strokeWidth="0.8" />
          {/* Africa */}
          <path d="M 450 175 L 550 165 L 570 210 L 560 300 L 520 380 L 480 390 L 440 350 L 430 270 L 445 210 Z"
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.15)" strokeWidth="0.8" />
          {/* Asia */}
          <path d="M 555 65 L 750 55 L 850 90 L 870 150 L 820 200 L 700 210 L 620 200 L 560 165 L 545 120 Z"
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.15)" strokeWidth="0.8" />
          {/* Australia */}
          <path d="M 780 310 L 890 300 L 920 340 L 910 390 L 860 410 L 800 400 L 770 370 L 765 330 Z"
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.15)" strokeWidth="0.8" />

          {/* Connection lines between threats */}
          {INCIDENTS.slice(0, visibleCount).map((inc, i) =>
            INCIDENTS.slice(0, visibleCount).filter((_, j) => j > i && j < i + 3).map((target, j) => (
              <line
                key={`${i}-${j}`}
                x1={inc.x} y1={inc.y}
                x2={target.x} y2={target.y}
                stroke="rgba(239,68,68,0.12)"
                strokeWidth="0.8"
                strokeDasharray="4,4"
              >
                <animate attributeName="stroke-dashoffset" from="0" to="-24" dur="2s" repeatCount="indefinite" />
              </line>
            ))
          )}

          {/* ArmorIQ center hub (USA East Coast) */}
          <g transform="translate(260,185)">
            <circle r="20" fill="none" stroke="rgba(99,102,241,0.2)" strokeWidth="1">
              <animate attributeName="r" values="18;28;18" dur="3s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.4;0;0.4" dur="3s" repeatCount="indefinite" />
            </circle>
            <circle r="10" fill="rgba(99,102,241,0.15)" stroke="rgba(99,102,241,0.5)" strokeWidth="1.5" />
            <text x="0" y="4" textAnchor="middle" fill="#a78bfa" fontSize="8" fontWeight="700" fontFamily="Inter">🔐</text>
          </g>

          {/* Threats */}
          {INCIDENTS.slice(0, visibleCount).map((inc, i) => (
            <PulsingThreat key={inc.id} x={inc.x} y={inc.y} label={inc.label} delay={i} />
          ))}
        </svg>
      </div>

      {/* Footer stats */}
      <div className="flex items-center gap-4 px-5 pb-4 text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-400/70" />
          <span className="text-slate-500">{INCIDENTS.length} active threats</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-violet-400/70" />
          <span className="text-slate-500">ArmorIQ hub (active)</span>
        </div>
        <span className="ml-auto text-slate-600">All blocked · 0 breaches</span>
      </div>
    </div>
  );
}
