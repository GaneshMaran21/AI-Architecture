"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

/** Floating green embedding vectors for the RAG architecture atmosphere. */
export function EmbeddingField() {
  const points = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        x: 8 + (i * 37) % 84,
        y: 12 + (i * 53) % 76,
        delay: (i % 7) * 0.35,
        size: 3 + (i % 4),
      })),
    [],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {points.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-emerald-400"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            boxShadow: "0 0 12px rgba(34,197,94,0.7)",
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.25, 0.9, 0.25],
            scale: [1, 1.4, 1],
          }}
          transition={{
            duration: 4 + (p.id % 5),
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
