"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ArchitectureDefinition, ExampleQuestion, HybridBranch } from "@/lib/architectures";
import {
  buildFlowPath,
  resolveMcpTool,
  routeQuestion,
} from "@/lib/routing/questionRouter";
import { useArchitectureStore } from "@/store/useArchitectureStore";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  FlowEdge,
  FlowNode,
  isEdgeDimmed,
  isNodeDimmed,
  type FlowOrientation,
} from "@/components/architecture/FlowPrimitives";
import { NodeDetailPanel } from "@/components/architecture/NodeDetailPanel";
import { QuestionInput } from "@/components/architecture/QuestionInput";
import { SqlPreview } from "@/components/architecture/SqlPreview";
import { EmbeddingField } from "@/components/architecture/EmbeddingField";
import { Button } from "@/components/ui/button";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

interface ArchitectureViewerProps {
  architecture: ArchitectureDefinition;
  exampleQuestions: ExampleQuestion[];
  sampleSql?: string;
}

/** Per-step delay — snappy enough that the flow never feels hung. */
const STEP_MS = 260;
const HOLD_MS = 380;
const INTRO_DELAY_MS = 400;

/** Full-screen interactive architecture canvas with request-flow animation. */
export function ArchitectureViewer({ architecture, exampleQuestions, sampleSql }: ArchitectureViewerProps) {
  const { meta, nodes, edges } = architecture;
  const containerRef = useRef<HTMLDivElement>(null);
  const flowTokenRef = useRef(0);
  const isDesktop = useMediaQuery("(min-width: 640px)");
  const orientation: FlowOrientation = isDesktop ? "horizontal" : "vertical";

  const [scale, setScale] = useState(1);
  const [sqlVisible, setSqlVisible] = useState(false);

  const {
    activeNodeIds,
    activeEdgeIds,
    highlightedBranch,
    isFlowPlaying,
    selectedNode,
    routeReason,
    selectNode,
    setActiveNodes,
    setActiveEdges,
    setHighlightedBranch,
    setFlowPlaying,
    setQuestion,
    resetFlow,
  } = useArchitectureStore();

  const layout = useMemo(() => {
    // Pack used rows/cols tightly so unused grid slots don't leave empty gaps.
    const rows = [...new Set(nodes.map((n) => n.row))].sort((a, b) => a - b);
    const cols = [...new Set(nodes.map((n) => n.col))].sort((a, b) => a - b);
    const rowIndex = new Map(rows.map((r, i) => [r, i]));
    const colIndex = new Map(cols.map((c, i) => [c, i]));
    const stageCount = rows.length;
    const laneCount = cols.length;

    if (orientation === "horizontal") {
      const stageW = stageCount >= 9 ? 126 : stageCount >= 7 ? 144 : 160;
      const laneH = laneCount >= 5 ? 112 : laneCount >= 3 ? 130 : 150;
      const padX = 52;
      const padY = 56;
      const width = padX * 2 + stageCount * stageW;
      const height = padY * 2 + Math.max(laneCount, 1) * laneH;
      const positions = new Map<string, { x: number; y: number }>();
      for (const n of nodes) {
        const si = rowIndex.get(n.row)!;
        const li = colIndex.get(n.col)!;
        positions.set(n.id, {
          x: padX + (si + 0.5) * stageW,
          y: padY + (li + 0.5) * laneH,
        });
      }
      return { width, height, positions, compact: stageCount >= 8 };
    }

    const colW = 104;
    const rowH = 108;
    const padX = 40;
    const padY = 40;
    const width = padX * 2 + laneCount * colW;
    const height = padY * 2 + stageCount * rowH;
    const positions = new Map<string, { x: number; y: number }>();
    for (const n of nodes) {
      const si = rowIndex.get(n.row)!;
      const li = colIndex.get(n.col)!;
      positions.set(n.id, {
        x: padX + (li + 0.5) * colW,
        y: padY + (si + 0.5) * rowH,
      });
    }
    return { width, height, positions, compact: true };
  }, [nodes, orientation]);

  // Fit canvas to the available width on orientation / resize changes.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const fit = () => {
      const available = el.clientWidth - 16;
      if (available <= 0) return;
      const next = Math.min(1.05, Math.max(0.45, available / layout.width));
      setScale(next);
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout.width, orientation]);

  const wait = (ms: number, token: number) =>
    new Promise<boolean>((resolve) => {
      window.setTimeout(() => resolve(flowTokenRef.current === token), ms);
    });

  const playFlow = useCallback(
    async (question: string) => {
      const token = ++flowTokenRef.current;
      const route = routeQuestion(question, exampleQuestions);
      setQuestion(question, route.reason);
      setFlowPlaying(true);
      setSqlVisible(false);

      let path = buildFlowPath(meta.id, route.hybridBranch);
      if (meta.id === "mcp") {
        const tool = resolveMcpTool(question);
        path = path.map((id) => (id.startsWith("tool-") ? tool : id));
      }

      const branch: HybridBranch =
        meta.id === "hybrid" ? route.hybridBranch : "all";
      setHighlightedBranch(branch);
      setActiveNodes([]);
      setActiveEdges([]);

      const visited: string[] = [];
      const litEdges: string[] = [];

      for (let i = 0; i < path.length; i++) {
        if (flowTokenRef.current !== token) return;

        const nodeId = path[i];
        visited.push(nodeId);
        setActiveNodes([...visited]);

        if (i > 0) {
          const from = path[i - 1];
          const to = nodeId;
          const edge = edges.find(
            (e) =>
              (e.from === from && e.to === to) ||
              (e.from === to && e.to === from),
          );
          if (edge) {
            litEdges.push(edge.id);
          } else {
            for (const c of edges) {
              if (
                path.includes(c.from) &&
                path.includes(c.to) &&
                (c.from === from || c.to === to) &&
                !litEdges.includes(c.id)
              ) {
                litEdges.push(c.id);
              }
            }
          }
          setActiveEdges([...litEdges]);
        }

        if (meta.id === "text-to-sql" && nodeId === "sql-gen") {
          setSqlVisible(true);
        }

        const stillCurrent = await wait(STEP_MS, token);
        if (!stillCurrent) return;
      }

      const held = await wait(HOLD_MS, token);
      if (held) setFlowPlaying(false);
    },
    [
      exampleQuestions,
      edges,
      meta.id,
      setActiveEdges,
      setActiveNodes,
      setFlowPlaying,
      setHighlightedBranch,
      setQuestion,
    ],
  );

  // Auto-play once per architecture (canceled on unmount / architecture change).
  useEffect(() => {
    const t = window.setTimeout(() => {
      const question = exampleQuestions.find((item) => item.architecture === meta.id)
        ?? exampleQuestions[0];
      if (question) void playFlow(question.text);
    }, INTRO_DELAY_MS);

    return () => {
      window.clearTimeout(t);
      flowTokenRef.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.id]);

  const hasActiveFlow = activeNodeIds.length > 0;

  return (
    <div className="relative flex min-h-screen flex-col bg-atmosphere pt-24">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-30 blur-[120px]"
          style={{ background: meta.color }}
        />
        {meta.id === "rag" && <EmbeddingField />}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4">
        <div className="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              className="mb-2 text-xs font-medium uppercase tracking-[0.25em]"
              style={{ color: meta.color }}
            >
              {meta.shortName} Architecture
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-white sm:text-4xl">
              {meta.name}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-400">{meta.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="secondary"
              onClick={() => setScale((s) => Math.max(0.4, s - 0.08))}
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              onClick={() => setScale((s) => Math.min(1.4, s + 0.08))}
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                flowTokenRef.current += 1;
                resetFlow();
                setSqlVisible(false);
                setFlowPlaying(false);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>
        </div>

        <QuestionInput
          exampleQuestions={exampleQuestions}
          onSubmit={playFlow}
          isPlaying={isFlowPlaying}
          accentColor={meta.color}
          className="mb-3"
        />

        <AnimatePresence>
          {routeReason && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mb-3 text-center text-xs text-cyan-300/80"
            >
              {routeReason}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div
        ref={containerRef}
        className="relative z-10 mx-auto w-full max-w-[1400px] flex-1 overflow-x-auto overflow-y-hidden px-2 pb-24"
      >
        {/* Outer box sized to the *visual* scaled size so the flow doesn't hang in empty space */}
        <div
          className="relative mx-auto"
          style={{
            width: layout.width * scale,
            height: layout.height * scale,
          }}
        >
          <div
            className="absolute left-0 top-0 origin-top-left transition-[transform] duration-300 ease-out"
            style={{
              width: layout.width,
              height: layout.height,
              transform: `scale(${scale})`,
            }}
          >
            <svg
              width={layout.width}
              height={layout.height}
              className="absolute inset-0 overflow-visible"
            >
              {edges.map((edge) => {
                const from = layout.positions.get(edge.from);
                const to = layout.positions.get(edge.to);
                if (!from || !to) return null;
                const active = activeEdgeIds.includes(edge.id);
                const dimmed = isEdgeDimmed(
                  edge.branch,
                  highlightedBranch,
                  hasActiveFlow,
                );
                return (
                  <FlowEdge
                    key={edge.id}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    active={active}
                    dimmed={dimmed}
                    color={meta.color}
                    particle={active}
                    label={edge.label}
                    orientation={orientation}
                  />
                );
              })}
            </svg>

            {nodes.map((node) => {
              const pos = layout.positions.get(node.id)!;
              const active = activeNodeIds.includes(node.id);
              const dimmed = isNodeDimmed(node, highlightedBranch, hasActiveFlow);
              const toolInactive =
                node.kind === "tool" && hasActiveFlow && !active;

              return (
                <FlowNode
                  key={node.id}
                  node={node}
                  x={pos.x}
                  y={pos.y}
                  active={active}
                  dimmed={dimmed || !!toolInactive}
                  selected={selectedNode?.id === node.id}
                  accentColor={meta.color}
                  compact={layout.compact}
                  onClick={() => selectNode(node)}
                />
              );
            })}

            {meta.id === "text-to-sql" && (
              <div className="absolute bottom-0 left-1/2 z-30 w-[min(480px,90%)] -translate-x-1/2">
                {sampleSql && <SqlPreview visible={sqlVisible} sql={sampleSql} />}
              </div>
            )}
          </div>
        </div>
      </div>

      <NodeDetailPanel node={selectedNode} accentColor={meta.color} />
    </div>
  );
}
