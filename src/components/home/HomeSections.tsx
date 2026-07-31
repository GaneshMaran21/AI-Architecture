"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { architectureList } from "@/lib/architectures";
import { ArchitectureCard } from "@/components/architecture/ArchitectureCard";
import { ComparisonTable } from "@/components/comparison/ComparisonTable";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

/** Below-the-fold home sections: preview cards + comparison teaser. */
export function HomeSections() {
  return (
    <>
      <section className="relative bg-atmosphere px-4 py-28">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-14 max-w-2xl"
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.28em] text-cyan-300/80">
              Four Patterns
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-white sm:text-5xl">
              Architectures that turn ERP into intelligence
            </h2>
            <p className="mt-4 text-slate-400">
              Each pattern solves a different class of enterprise question—live operations,
              knowledge, analytics, or all three.
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2">
            {architectureList.map((arch, i) => (
              <ArchitectureCard key={arch.meta.id} architecture={arch} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="relative px-4 py-28">
        <div className="pointer-events-none absolute inset-0 bg-atmosphere opacity-80" />
        <div className="relative mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.28em] text-violet-300/80">
              Decision Framework
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-white sm:text-4xl">
              Compare at a glance
            </h2>
          </motion.div>
          <ComparisonTable />
          <div className="mt-12 flex justify-center">
            <Button asChild variant="outline" size="lg">
              <Link href="/compare">
                Open full comparison
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/6 px-4 py-10 text-center">
        <p className="text-sm text-slate-400">
          Designed &amp; built by{" "}
          <a
            href="https://portfolio-ganesh-12.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-cyan-300/90 transition-colors hover:text-cyan-200"
          >
            Ganesh Kumaran
          </a>
          <span className="text-slate-600"> · </span>
          <span className="text-slate-500">Full Stack AI Engineer</span>
        </p>
        <p className="mt-2 text-xs text-slate-600">
          Enterprise AI Architectures — Interactive Client Demo
        </p>
      </footer>
    </>
  );
}
