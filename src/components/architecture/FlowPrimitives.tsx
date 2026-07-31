"use client";

import { memo, useId, type ComponentType, type CSSProperties } from "react";
import { motion } from "framer-motion";
import {
  Bot,
  Brain,
  Database,
  FileSearch,
  GitBranch,
  LayoutDashboard,
  Network,
  Server,
  Sparkles,
  User,
  Workflow,
  Code2,
  Layers,
  Boxes,
} from "lucide-react";
import type { ArchitectureNode, HybridBranch, NodeKind } from "@/lib/architectures";
import { cn } from "@/lib/utils";

const kindIcon: Record<
  NodeKind,
  ComponentType<{ className?: string; style?: CSSProperties }>
> = {
  user: User,
  copilot: Bot,
  llm: Brain,
  intent: Workflow,
  mcp: Network,
  tool: Boxes,
  api: Server,
  database: Database,
  builder: Sparkles,
  dashboard: LayoutDashboard,
  embedding: FileSearch,
  vector: Layers,
  context: FileSearch,
  schema: Code2,
  sql: Code2,
  results: Database,
  summary: LayoutDashboard,
  aggregator: GitBranch,
  branch: GitBranch,
};

export type FlowOrientation = "horizontal" | "vertical";

interface FlowNodeProps {
  node: ArchitectureNode;
  x: number;
  y: number;
  active: boolean;
  dimmed: boolean;
  selected: boolean;
  accentColor: string;
  compact?: boolean;
  onClick: () => void;
}

/** Interactive architecture node with light pulse when active. */
export const FlowNode = memo(function FlowNode({
  node,
  x,
  y,
  active,
  dimmed,
  selected,
  accentColor,
  compact,
  onClick,
}: FlowNodeProps) {
  const Icon = kindIcon[node.kind] ?? Sparkles;
  const isTool = node.kind === "tool";
  const size = isTool ? (compact ? 44 : 52) : compact ? 56 : 64;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: dimmed ? 0.22 : 1,
        scale: active ? 1.05 : 1,
      }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-left will-change-transform",
        isTool ? "w-[88px]" : compact ? "w-[108px]" : "w-[128px]",
      )}
      style={{ left: x, top: y }}
      whileHover={{ scale: dimmed ? 1 : 1.07 }}
    >
      <div
        className={cn(
          "relative flex items-center justify-center rounded-2xl border backdrop-blur-md",
          isTool ? "rounded-xl" : "rounded-2xl",
          selected ? "border-white/40" : "border-white/12",
          active && "flow-node-active",
        )}
        style={{
          width: size,
          height: size,
          background: active
            ? `linear-gradient(145deg, ${accentColor}55, rgba(0,0,0,0.92))`
            : "rgba(14, 14, 14, 0.82)",
          boxShadow: active
            ? `0 0 0 1px ${accentColor}77, 0 0 22px ${accentColor}55`
            : selected
              ? `0 0 0 1px ${accentColor}88, 0 0 16px ${accentColor}30`
              : "0 8px 20px rgba(0,0,0,0.3)",
          // CSS variable for the ripple ring
          ["--node-accent" as string]: accentColor,
        }}
      >
        {active && (
          <span
            className="flow-node-ring pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{ borderColor: accentColor }}
          />
        )}
        <Icon
          className={cn(isTool || compact ? "h-4 w-4" : "h-5 w-5")}
          style={{ color: active || selected ? "#fff" : accentColor }}
        />
      </div>
      <div className="text-center">
        <p
          className={cn(
            "font-[family-name:var(--font-display)] leading-tight text-white",
            isTool || compact ? "text-[10px]" : "text-xs font-medium",
          )}
        >
          {node.label}
        </p>
        {node.subtitle && !isTool && !compact && (
          <p className="mt-0.5 hidden text-[10px] text-slate-500 sm:block">
            {node.subtitle}
          </p>
        )}
      </div>
    </motion.button>
  );
});

interface FlowEdgeProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  active: boolean;
  dimmed: boolean;
  color: string;
  particle?: boolean;
  label?: string;
  orientation: FlowOrientation;
}

/** Smooth bezier connection with a traveling particle when active. */
export const FlowEdge = memo(function FlowEdge({
  x1,
  y1,
  x2,
  y2,
  active,
  dimmed,
  color,
  particle,
  label,
  orientation,
}: FlowEdgeProps) {
  const uid = useId();
  const path =
    orientation === "horizontal"
      ? (() => {
          const midX = (x1 + x2) / 2;
          return `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
        })()
      : (() => {
          const midY = (y1 + y2) / 2;
          return `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
        })();

  const labelX = (x1 + x2) / 2;
  const labelY = (y1 + y2) / 2 - (orientation === "horizontal" ? 12 : 8);

  return (
    <g
      style={{
        opacity: dimmed ? 0.12 : 1,
        transition: "opacity 0.25s ease",
      }}
    >
      <path d={path} fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth={1.5} />
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={active ? 2.4 : 1.4}
        strokeLinecap="round"
        opacity={active ? 1 : 0.22}
        style={{
          filter: active ? `drop-shadow(0 0 5px ${color})` : undefined,
          strokeDasharray: active ? "6 8" : undefined,
          transition: "opacity 0.2s ease, stroke-width 0.2s ease",
        }}
        className={active ? "flow-edge-dash" : undefined}
      />
      {particle && active && (
        <circle r={3.2} fill="#fff" filter={`drop-shadow(0 0 8px ${color})`}>
          <animateMotion dur="0.55s" repeatCount="indefinite" path={path} />
        </circle>
      )}
      {label && (
        <text
          x={labelX}
          y={labelY}
          textAnchor="middle"
          fill="rgba(148,163,184,0.7)"
          style={{ fontSize: 9 }}
        >
          {label}
        </text>
      )}
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0.1" />
          <stop offset="100%" stopColor={color} stopOpacity="0.85" />
        </linearGradient>
      </defs>
    </g>
  );
});

export function isNodeDimmed(
  node: ArchitectureNode,
  highlightedBranch: HybridBranch,
  hasActiveFlow: boolean,
): boolean {
  if (!hasActiveFlow || highlightedBranch === "all") return false;
  if (!node.branch) return false;
  return node.branch !== highlightedBranch;
}

export function isEdgeDimmed(
  branch: HybridBranch | undefined,
  highlightedBranch: HybridBranch,
  hasActiveFlow: boolean,
): boolean {
  if (!hasActiveFlow || highlightedBranch === "all") return false;
  if (!branch) return false;
  return branch !== highlightedBranch;
}
