"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, Wrench, Shield, Clock } from "lucide-react";
import type { ArchitectureNode } from "@/lib/architectures";
import { Button } from "@/components/ui/button";
import { useArchitectureStore } from "@/store/useArchitectureStore";

interface NodeDetailPanelProps {
  node: ArchitectureNode | null;
  accentColor: string;
}

/** Side panel explaining a clicked architecture node. */
export function NodeDetailPanel({ node, accentColor }: NodeDetailPanelProps) {
  const panelOpen = useArchitectureStore((s) => s.panelOpen);
  const setPanelOpen = useArchitectureStore((s) => s.setPanelOpen);

  return (
    <AnimatePresence>
      {panelOpen && node && (
        <>
          <motion.button
            type="button"
            aria-label="Close panel"
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:bg-transparent md:backdrop-blur-0 md:pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPanelOpen(false)}
          />
          <motion.aside
            initial={{ x: "100%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col glass-strong shadow-2xl"
            style={{
              boxShadow: `-20px 0 60px rgba(0,0,0,0.4), 0 0 40px ${accentColor}22`,
            }}
          >
            <div className="flex items-start justify-between border-b border-white/8 px-6 py-5">
              <div>
                <p
                  className="mb-1 text-[11px] font-medium uppercase tracking-[0.2em]"
                  style={{ color: accentColor }}
                >
                  {node.kind}
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-white">
                  {node.label}
                </h2>
                {node.subtitle && (
                  <p className="mt-1 text-sm text-slate-400">{node.subtitle}</p>
                )}
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setPanelOpen(false)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              <section>
                <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Zap className="h-3.5 w-3.5" style={{ color: accentColor }} />
                  Purpose
                </h3>
                <p className="text-sm leading-relaxed text-slate-200">{node.purpose}</p>
              </section>

              <section>
                <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Wrench className="h-3.5 w-3.5" style={{ color: accentColor }} />
                  Responsibilities
                </h3>
                <ul className="space-y-2">
                  {node.responsibilities.map((r) => (
                    <li
                      key={r}
                      className="flex gap-2 text-sm text-slate-300"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: accentColor }}
                      />
                      {r}
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Shield className="h-3.5 w-3.5" style={{ color: accentColor }} />
                  Technologies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {node.technologies.map((t) => (
                    <span
                      key={t}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Advantages
                </h3>
                <ul className="space-y-2">
                  {node.advantages.map((a) => (
                    <li key={a} className="text-sm text-emerald-300/90">
                      + {a}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-white/8 bg-white/3 p-4">
                <h3 className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Clock className="h-3.5 w-3.5" style={{ color: accentColor }} />
                  Typical Latency
                </h3>
                <p className="font-[family-name:var(--font-mono)] text-lg text-cyan-300">
                  {node.latency} (illustrative)
                </p>
              </section>

              {node.examplePayload && (
                <section>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Example Payload
                  </h3>
                  <pre className="overflow-x-auto rounded-xl border border-white/8 bg-black p-4 font-[family-name:var(--font-mono)] text-[11px] leading-relaxed text-cyan-100/90">
                    {JSON.stringify(node.examplePayload, null, 2)}
                  </pre>
                </section>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
