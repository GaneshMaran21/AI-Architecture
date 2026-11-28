"use client";

import { AnimatePresence, motion } from "framer-motion";

interface SqlPreviewProps {
  visible: boolean;
  sql: string;
}

/** Animated code editor showing generated Text-to-SQL output. */
export function SqlPreview({ visible, sql }: SqlPreviewProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ type: "spring", stiffness: 280, damping: 26 }}
          className="sql-editor glow-orange"
        >
          <div className="sql-editor-header">
            <span className="sql-dot bg-red-400/80" />
            <span className="sql-dot bg-amber-400/80" />
            <span className="sql-dot bg-emerald-400/80" />
            <span className="ml-3 text-[11px] text-orange-200/70">
              generated_query.sql
            </span>
          </div>
          <pre className="overflow-x-auto p-4 text-[11px] leading-relaxed text-orange-100/90">
            <Typewriter text={sql} />
          </pre>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Typewriter({ text }: { text: string }) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {text.split("").map((ch, i) => (
        <motion.span
          key={`${i}-${ch}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.008, duration: 0.01 }}
        >
          {ch}
        </motion.span>
      ))}
    </motion.span>
  );
}
