"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  GitCompareArrows,
  Layers,
  Mail,
  Presentation,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useArchitectureStore } from "@/store/useArchitectureStore";
import type { ArchitectureMeta } from "@/lib/architectures";
import { useEffect } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/architectures", label: "Architectures" },
  { href: "/compare", label: "Compare" },
];

/** Top navigation with glassmorphism and presentation-mode toggle. */
export function Navbar({ architectures }: { architectures: ArchitectureMeta[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const presentationMode = useArchitectureStore((s) => s.presentationMode);
  const setPresentationMode = useArchitectureStore((s) => s.setPresentationMode);
  const setPresentationIndex = useArchitectureStore((s) => s.setPresentationIndex);

  useEffect(() => {
    document.body.classList.toggle("presentation-mode", presentationMode);
    return () => document.body.classList.remove("presentation-mode");
  }, [presentationMode]);

  // Keep presentation index in sync with the current architecture route
  useEffect(() => {
    const match = pathname.match(/\/architectures\/([^/]+)/);
    if (!match) return;
    const idx = architectures.findIndex((a) => a.id === match[1]);
    if (idx >= 0) setPresentationIndex(idx);
  }, [architectures, pathname, setPresentationIndex]);

  if (presentationMode) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed right-4 top-4 z-50 flex items-center gap-2"
      >
        <div className="glass rounded-full px-3 py-1.5 text-xs text-cyan-200/90">
          Presentation Mode
        </div>
        <Button
          size="icon"
          variant="secondary"
          onClick={() => setPresentationMode(false)}
          aria-label="Exit presentation"
        >
          <X className="h-4 w-4" />
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed left-0 right-0 top-0 z-50 px-4 pt-4"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl glass px-4 py-3 glow-blue">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/30">
            <Sparkles className="h-4 w-4 text-white" />
          </span>
          <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight text-slate-100 transition-colors group-hover:text-white">
            Enterprise AI
            <span className="text-cyan-300/80"> Architectures</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-xl px-3.5 py-2 text-sm transition-colors",
                  active ? "text-white" : "text-slate-400 hover:text-slate-100",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-xl border border-white/10 bg-white/8"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {link.href === "/architectures" && <Layers className="h-3.5 w-3.5" />}
                  {link.href === "/compare" && <GitCompareArrows className="h-3.5 w-3.5" />}
                  {link.label}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Button asChild size="sm" variant="ghost" className="gap-1.5 text-sky-200">
            <Link href="/#contact">
              <Mail className="hidden h-4 w-4 min-[360px]:block" aria-hidden="true" />
              Contact
            </Link>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setPresentationMode(true);
              const onArch = pathname.match(/\/architectures\/([^/]+)/);
              if (!onArch) {
                setPresentationIndex(3);
                router.push("/architectures/hybrid");
              }
            }}
            className="gap-1.5"
            aria-label="Present"
          >
            <Presentation className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Present</span>
          </Button>
        </div>
      </div>
    </motion.nav>
  );
}
