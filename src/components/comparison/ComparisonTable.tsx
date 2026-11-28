"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { ArchitectureDefinition } from "@/lib/architectures";
import { cn } from "@/lib/utils";

const metrics = [
  { key: "complexity", label: "Complexity" },
  { key: "cost", label: "Cost" },
  { key: "latency", label: "Latency" },
  { key: "scalability", label: "Scalability" },
  { key: "maintenance", label: "Maintenance" },
  { key: "security", label: "Security" },
] as const;

type MetricKey = (typeof metrics)[number]["key"];

function ScoreBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/8">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          whileInView={{ width: `${(value / 5) * 100}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <span className="font-[family-name:var(--font-mono)] text-xs text-slate-400">
        {value}/5
      </span>
    </div>
  );
}

/** Expandable architecture comparison across cost, latency, security, etc. */
export function ComparisonTable({ architectures }: { architectures: ArchitectureDefinition[] }) {
  const [expanded, setExpanded] = useState<string | null>("hybrid");

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <p className="px-5 text-sm text-slate-400">Illustrative ratings for discussion.</p>
      <div className="hidden grid-cols-[1.4fr_repeat(6,1fr)] gap-3 px-5 text-[11px] uppercase tracking-wider text-slate-500 md:grid">
        <span>Architecture</span>
        {metrics.map((m) => (
          <span key={m.key}>{m.label}</span>
        ))}
      </div>

      {architectures.map((arch, i) => {
        const open = expanded === arch.meta.id;
        return (
          <motion.div
            key={arch.meta.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.55 }}
            className={cn(
              "overflow-hidden rounded-2xl glass transition-shadow",
              open && "glow-blue",
            )}
          >
            <button
              type="button"
              onClick={() => setExpanded(open ? null : arch.meta.id)}
              className="flex w-full items-center gap-4 px-5 py-4 text-left"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: arch.meta.color, boxShadow: `0 0 12px ${arch.meta.color}` }}
              />
              <div className="min-w-0 flex-1">
                <p className="font-[family-name:var(--font-display)] font-semibold text-white">
                  {arch.meta.name}
                </p>
                <p className="truncate text-xs text-slate-500">{arch.meta.tagline}</p>
              </div>

              <div className="hidden flex-1 grid-cols-6 gap-3 md:grid">
                {metrics.map((m) => (
                  <ScoreBar
                    key={m.key}
                    value={arch.meta[m.key as MetricKey]}
                    color={arch.meta.color}
                  />
                ))}
              </div>

              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                  open && "rotate-180",
                )}
              />
            </button>

            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-6 border-t border-white/8 px-5 py-5 md:grid-cols-3">
                    <div className="space-y-3 md:hidden">
                      {metrics.map((m) => (
                        <div key={m.key} className="flex items-center justify-between">
                          <span className="text-xs text-slate-400">{m.label}</span>
                          <ScoreBar
                            value={arch.meta[m.key as MetricKey]}
                            color={arch.meta.color}
                          />
                        </div>
                      ))}
                    </div>
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-400/90">
                        Advantages
                      </h4>
                      <ul className="space-y-1.5">
                        {arch.meta.advantages.map((a) => (
                          <li key={a} className="text-sm text-slate-300">
                            + {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-orange-400/90">
                        Trade-offs
                      </h4>
                      <ul className="space-y-1.5">
                        {arch.meta.disadvantages.map((d) => (
                          <li key={d} className="text-sm text-slate-300">
                            – {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-400/90">
                        Best For
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {arch.meta.bestFor.map((b) => (
                          <span
                            key={b}
                            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
