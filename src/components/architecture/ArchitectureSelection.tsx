"use client";

import type { ArchitectureDefinition } from "@/lib/architectures";
import { motion } from "framer-motion";
import { ArchitectureCard } from "@/components/architecture/ArchitectureCard";
import { NeuralBackground } from "@/components/home/NeuralBackground";

export function ArchitectureSelection({ architectures }: { architectures: ArchitectureDefinition[] }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-atmosphere pt-28 pb-20">
      <NeuralBackground particleCount={40} color="34, 211, 238" />
      <div className="relative z-10 mx-auto max-w-6xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 max-w-2xl"
        >
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.28em] text-cyan-300/80">
            Select a Pattern
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-white sm:text-6xl">
            Architecture Selection
          </h1>
          <p className="mt-4 text-lg text-slate-400">
            Choose an architecture to explore the live request flow, inspect every node, and
            animate example ERP questions.
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2">
          {architectures.map((arch, i) => (
            <ArchitectureCard key={arch.meta.id} architecture={arch} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
