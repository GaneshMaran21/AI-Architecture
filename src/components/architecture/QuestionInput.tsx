"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Send, Sparkles } from "lucide-react";
import type { ExampleQuestion } from "@/lib/architectures";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuestionInputProps {
  exampleQuestions: ExampleQuestion[];
  onSubmit: (question: string) => void;
  isPlaying?: boolean;
  accentColor: string;
  className?: string;
}

/** Demo question bar that drives architecture flow animations. */
export function QuestionInput({
  exampleQuestions,
  onSubmit,
  isPlaying,
  accentColor,
  className,
}: QuestionInputProps) {
  const [value, setValue] = useState(exampleQuestions[0].text);
  const [hint, setHint] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setHint((h) => (h + 1) % exampleQuestions.length);
    }, 5000);
    return () => clearInterval(id);
  }, [exampleQuestions.length]);

  const submit = () => {
    if (!value.trim()) return;
    onSubmit(value.trim());
  };

  return (
    <div className={cn("w-full max-w-3xl", className)}>
      <div
        className="glass flex items-center gap-2 rounded-2xl p-2 glow-blue"
        style={{ boxShadow: `0 0 40px ${accentColor}22` }}
      >
        <div
          className="ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{ background: `${accentColor}22` }}
        >
          <Sparkles className="h-4 w-4" style={{ color: accentColor }} />
        </div>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Ask an ERP question…"
          className="h-11 flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
        />
        <Button
          onClick={submit}
          size="sm"
          className="shrink-0 gap-1.5"
          style={{
            background: `linear-gradient(135deg, ${accentColor}, #22d3ee)`,
          }}
        >
          {isPlaying ? (
            <>
              <Play className="h-3.5 w-3.5 animate-pulse" />
              Running
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              Animate
            </>
          )}
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {exampleQuestions.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              setValue(q.text);
              onSubmit(q.text);
            }}
            className={cn(
              "rounded-full border border-white/8 bg-white/3 px-3 py-1.5 text-[11px] text-slate-400 transition-all hover:border-white/20 hover:text-slate-200",
              value === q.text && "border-blue-400/40 text-cyan-200",
            )}
          >
            {q.text}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={hint}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="mt-3 text-center text-[11px] text-slate-500"
        >
          Try: “{exampleQuestions[hint].text}”
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
