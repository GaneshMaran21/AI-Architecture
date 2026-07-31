"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import type { ArchitectureId } from "@/lib/architectures";

interface CardIllustrationProps {
  id: ArchitectureId;
  color: string;
}

/**
 * Glassy outline illustrations that fill empty card space —
 * themed per architecture (tools, vectors, SQL, brain).
 */
export function CardIllustration({ id, color }: CardIllustrationProps) {
  return (
    <div className="pointer-events-none relative mx-auto flex h-[158px] w-full max-w-[320px] shrink-0 items-center justify-center">
      {id === "mcp" && <McpIllustration color={color} />}
      {id === "rag" && <RagIllustration color={color} />}
      {id === "text-to-sql" && <SqlIllustration color={color} />}
      {id === "hybrid" && <HybridIllustration color={color} />}
    </div>
  );
}

/** MCP: API gateway + tool chips connected by glowing lines. */
function McpIllustration({ color }: { color: string }) {
  const uid = useId().replace(/:/g, "");
  const tools = ["Attendance", "Finance", "Inventory", "Vendor"];
  return (
    <svg viewBox="0 0 280 140" className="h-full w-full" fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-glow`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.55" />
          <stop offset="100%" stopColor={color} stopOpacity="0.08" />
        </linearGradient>
        <filter id={`${uid}-soft`}>
          <feGaussianBlur stdDeviation="1.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Hub */}
      <rect
        x="94"
        y="46"
        width="92"
        height="48"
        rx="14"
        fill={`url(#${uid}-glow)`}
        stroke={color}
        strokeOpacity="0.7"
        strokeWidth="1.5"
        filter={`url(#${uid}-soft)`}
      />
      <text x="140" y="68" textAnchor="middle" fill="#e8eef7" fontSize="10" fontFamily="system-ui" fontWeight="600">
        MCP Server
      </text>
      <text x="140" y="82" textAnchor="middle" fill={color} fontSize="8" fontFamily="system-ui" opacity="0.9">
        NestJS APIs
      </text>

      {tools.map((label, i) => {
        const x = 12 + (i % 2) * 184;
        const y = 10 + Math.floor(i / 2) * 82;
        const cx = x + 36;
        const cy = y + 18;
        return (
          <g key={label}>
            <line
              x1="140"
              y1="70"
              x2={cx}
              y2={cy}
              stroke={color}
              strokeOpacity="0.4"
              strokeWidth="1.2"
              strokeDasharray="4 5"
            />
            <motion.circle
              cx={(140 + cx) / 2}
              cy={(70 + cy) / 2}
              r="2.5"
              fill={color}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2, delay: i * 0.25, repeat: Infinity }}
            />
            <rect
              x={x}
              y={y}
              width="72"
              height="36"
              rx="10"
              fill="rgba(0,0,0,0.55)"
              stroke={color}
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <text
              x={x + 36}
              y={y + 22}
              textAnchor="middle"
              fill="#e8eef7"
              fontSize="9"
              fontFamily="system-ui"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** RAG: vector DB cylinder + floating embedding points. */
function RagIllustration({ color }: { color: string }) {
  const uid = useId().replace(/:/g, "");
  const points = [
    [36, 38],
    [68, 24],
    [52, 68],
    [92, 52],
    [212, 32],
    [244, 52],
    [228, 84],
    [198, 68],
  ];
  return (
    <svg viewBox="0 0 280 140" className="h-full w-full" fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0.05" />
        </linearGradient>
      </defs>

      <ellipse cx="140" cy="36" rx="52" ry="15" fill={`url(#${uid}-fill)`} stroke={color} strokeOpacity="0.7" strokeWidth="1.4" />
      <path
        d="M88 36 V92 C88 108 192 108 192 92 V36"
        fill={`url(#${uid}-fill)`}
        stroke={color}
        strokeOpacity="0.55"
        strokeWidth="1.3"
      />
      <ellipse cx="140" cy="92" rx="52" ry="15" fill="rgba(0,0,0,0.25)" stroke={color} strokeOpacity="0.65" strokeWidth="1.3" />
      <ellipse cx="140" cy="54" rx="52" ry="13" stroke={color} strokeOpacity="0.28" />
      <ellipse cx="140" cy="70" rx="52" ry="13" stroke={color} strokeOpacity="0.22" />
      <text x="140" y="76" textAnchor="middle" fill="#e8eef7" fontSize="10" fontFamily="system-ui" fontWeight="600">
        Vector DB
      </text>

      {points.map(([x, y], i) => (
        <g key={i}>
          <line x1={x} y1={y} x2={140} y2="68" stroke={color} strokeOpacity="0.2" strokeWidth="1" />
          <motion.circle
            cx={x}
            cy={y}
            r="4"
            fill={color}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.2 + (i % 3) * 0.3, delay: i * 0.12, repeat: Infinity }}
          />
        </g>
      ))}

      <text x="36" y="122" fill="rgba(200,230,210,0.65)" fontSize="9" fontFamily="system-ui">
        embeddings
      </text>
      <text x="198" y="122" fill="rgba(200,230,210,0.65)" fontSize="9" fontFamily="system-ui">
        top-k match
      </text>
    </svg>
  );
}

/** Text-to-SQL: glassy code editor with query lines. */
function SqlIllustration({ color }: { color: string }) {
  const uid = useId().replace(/:/g, "");
  const lines = [
    { label: "SELECT" },
    { label: "  SUM(amount)" },
    { label: "FROM expenses" },
    { label: "GROUP BY 1;" },
  ];
  return (
    <svg viewBox="0 0 280 140" className="h-full w-full" fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
        </linearGradient>
      </defs>

      <rect x="32" y="14" width="216" height="112" rx="14" fill={`url(#${uid}-glass)`} stroke={color} strokeOpacity="0.55" strokeWidth="1.4" />
      <path d="M32 40 H248" stroke={color} strokeOpacity="0.2" />
      <circle cx="50" cy="27" r="4.5" fill="#f87171" opacity="0.85" />
      <circle cx="66" cy="27" r="4.5" fill="#fbbf24" opacity="0.85" />
      <circle cx="82" cy="27" r="4.5" fill="#34d399" opacity="0.85" />
      <text x="168" y="31" textAnchor="middle" fill="rgba(255,210,170,0.7)" fontSize="9" fontFamily="ui-monospace, monospace">
        query.sql
      </text>

      {lines.map((line, i) => (
        <g key={i}>
          <motion.rect
            x="48"
            y={50 + i * 17}
            width={20 + line.label.length * 7}
            height="10"
            rx="3"
            fill={color}
            animate={{ opacity: [0.12, 0.28, 0.12] }}
            transition={{ duration: 2.6, delay: i * 0.2, repeat: Infinity }}
          />
          <text
            x="52"
            y={58 + i * 17}
            fill="rgba(255,235,210,0.9)"
            fontSize="9"
            fontFamily="ui-monospace, monospace"
          >
            {line.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Hybrid: glassy neural brain with three routing branches. */
function HybridIllustration({ color }: { color: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 280 140" className="h-full w-full" fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-brain`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      <path
        d="M140 18
           C106 12 72 32 68 56
           C64 80 88 100 114 104
           C128 106 134 100 140 92
           C146 100 152 106 166 104
           C192 100 216 80 212 56
           C208 32 174 12 140 18Z"
        fill={`url(#${uid}-brain)`}
        stroke={color}
        strokeOpacity="0.75"
        strokeWidth="1.6"
      />
      <path d="M140 26 C138 48 142 68 140 92" stroke={color} strokeOpacity="0.4" strokeWidth="1.1" />

      {[
        [110, 42],
        [126, 52],
        [154, 46],
        [170, 56],
        [118, 72],
        [162, 76],
        [140, 64],
      ].map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r="3.5"
          fill="#fff"
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.8, delay: i * 0.18, repeat: Infinity }}
        />
      ))}
      <path
        d="M110 42 L126 52 L140 64 L154 46 M126 52 L118 72 L140 64 L162 76 L170 56"
        stroke="#fff"
        strokeOpacity="0.35"
        strokeWidth="1"
      />

      {[
        { label: "MCP", x: 48, c: "#60a5fa" },
        { label: "RAG", x: 140, c: "#4ade80" },
        { label: "SQL", x: 232, c: "#fb923c" },
      ].map((b, i) => (
        <g key={b.label}>
          <line x1="140" y1="104" x2={b.x} y2="120" stroke={b.c} strokeOpacity="0.55" strokeWidth="1.2" />
          <motion.circle
            cx={(140 + b.x) / 2}
            cy={112}
            r="2.5"
            fill={b.c}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.6, delay: i * 0.3, repeat: Infinity }}
          />
          <rect
            x={b.x - 24}
            y="116"
            width="48"
            height="18"
            rx="7"
            fill="rgba(0,0,0,0.7)"
            stroke={b.c}
            strokeOpacity="0.7"
            strokeWidth="1.2"
          />
          <text x={b.x} y="128" textAnchor="middle" fill={b.c} fontSize="9" fontFamily="system-ui" fontWeight="600">
            {b.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
