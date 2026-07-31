"use client";

import Link from "next/link";
import { useRef, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  Database,
  Network,
  Search,
  Sparkles,
} from "lucide-react";
import type { ArchitectureDefinition } from "@/lib/architectures";
import { CardIllustration } from "@/components/architecture/CardIllustration";
import { cn } from "@/lib/utils";

const icons = {
  network: Network,
  search: Search,
  database: Database,
  sparkles: Sparkles,
} as const;

interface ArchitectureCardProps {
  architecture: ArchitectureDefinition;
  index: number;
}

/** Premium 3D-tilt selection card for an architecture. */
export function ArchitectureCard({ architecture, index }: ArchitectureCardProps) {
  const { meta } = architecture;
  const Icon = icons[meta.icon as keyof typeof icons] ?? Sparkles;
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 20 });

  const onMove = (e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const glowClass =
    meta.id === "mcp"
      ? "glow-blue"
      : meta.id === "rag"
        ? "glow-green"
        : meta.id === "text-to-sql"
          ? "glow-orange"
          : "glow-purple";

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1200 }}
    >
      <Link href={`/architectures/${meta.id}`}>
        <motion.div
          ref={ref}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className={cn(
            "group relative flex h-full min-h-[380px] flex-col overflow-hidden rounded-3xl glass p-7",
            glowClass,
          )}
        >
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-40 blur-3xl transition-opacity duration-500 group-hover:opacity-70"
            style={{ background: meta.color }}
          />

          <div className="relative z-10 flex items-start justify-between">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10"
              style={{
                background: `linear-gradient(135deg, ${meta.color}33, transparent)`,
                boxShadow: `0 0 24px ${meta.glowColor}`,
              }}
            >
              <Icon className="h-5 w-5" style={{ color: meta.color }} />
            </div>
            <ArrowUpRight className="h-5 w-5 text-slate-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
          </div>

          <div className="relative z-10 flex flex-1 items-center py-2">
            <CardIllustration id={meta.id} color={meta.color} />
          </div>

          <div className="relative z-10 mt-auto">
            <p className="mb-2 text-xs font-medium tracking-[0.2em] uppercase" style={{ color: meta.color }}>
              Architecture 0{index + 1}
            </p>
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-white">
              {meta.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{meta.tagline}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              {meta.bestFor.slice(0, 2).map((b) => (
                <span
                  key={b}
                  className="rounded-lg border border-white/8 bg-white/4 px-2.5 py-1 text-[11px] text-slate-300"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
