"use client";

import type { ArchitectureDefinition } from "@/lib/architectures";
import { motion } from "framer-motion";
import { ComparisonTable } from "@/components/comparison/ComparisonTable";
import { NeuralBackground } from "@/components/home/NeuralBackground";

export function ComparisonView({ architectures }: { architectures: ArchitectureDefinition[] }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-atmosphere pt-28 pb-20">
      <NeuralBackground particleCount={36} color="168, 85, 247" />
      <div className="relative z-10 mx-auto max-w-6xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-14 text-center"
        >
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.28em] text-violet-300/80">
            Decision Matrix
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-white sm:text-6xl">
            Architecture Comparison
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-400">
            Expand any row for advantages, trade-offs, and ideal use cases—cost, latency,
            scalability, maintenance, and security side by side.
          </p>
        </motion.div>
        <ComparisonTable architectures={architectures} />
      </div>
    </div>
  );
}
