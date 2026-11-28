"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ArchitectureMeta } from "@/lib/architectures";
import { useArchitectureStore } from "@/store/useArchitectureStore";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

/** Cinematic presentation controls for live client demos. */
export function PresentationControls({ architectures }: { architectures: ArchitectureMeta[] }) {
  const presentationMode = useArchitectureStore((s) => s.presentationMode);
  const presentationIndex = useArchitectureStore((s) => s.presentationIndex);
  const setPresentationIndex = useArchitectureStore((s) => s.setPresentationIndex);
  const setPresentationMode = useArchitectureStore((s) => s.setPresentationMode);
  const router = useRouter();

  useEffect(() => {
    if (!presentationMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPresentationMode(false);
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        const next = Math.min(architectures.length - 1, presentationIndex + 1);
        setPresentationIndex(next);
        router.push(`/architectures/${architectures[next].id}`);
      }
      if (e.key === "ArrowLeft") {
        const prev = Math.max(0, presentationIndex - 1);
        setPresentationIndex(prev);
        router.push(`/architectures/${architectures[prev].id}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    architectures,
    presentationMode,
    presentationIndex,
    router,
    setPresentationIndex,
    setPresentationMode,
  ]);

  return (
    <AnimatePresence>
      {presentationMode && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl glass-strong px-4 py-3 glow-purple"
        >
          <Button
            size="icon"
            variant="ghost"
            disabled={presentationIndex <= 0}
            onClick={() => {
              const prev = Math.max(0, presentationIndex - 1);
              setPresentationIndex(prev);
              router.push(`/architectures/${architectures[prev].id}`);
            }}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-2 px-2">
            {architectures.map((a, i) => (
              <button
                key={a.id}
                type="button"
                aria-label={a.name}
                onClick={() => {
                  setPresentationIndex(i);
                  router.push(`/architectures/${a.id}`);
                }}
                className="h-2 w-2 rounded-full transition-all"
                style={{
                  background: i === presentationIndex ? a.color : "rgba(148,163,184,0.35)",
                  boxShadow: i === presentationIndex ? `0 0 10px ${a.color}` : undefined,
                  transform: i === presentationIndex ? "scale(1.4)" : undefined,
                }}
              />
            ))}
          </div>

          <span className="hidden min-w-[140px] text-center text-xs text-slate-300 sm:block">
            {architectures[presentationIndex]?.shortName}
          </span>

          <Button
            size="icon"
            variant="ghost"
            disabled={presentationIndex >= architectures.length - 1}
            onClick={() => {
              const next = Math.min(architectures.length - 1, presentationIndex + 1);
              setPresentationIndex(next);
              router.push(`/architectures/${architectures[next].id}`);
            }}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button size="icon" variant="secondary" onClick={() => setPresentationMode(false)}>
            <X className="h-4 w-4" />
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
