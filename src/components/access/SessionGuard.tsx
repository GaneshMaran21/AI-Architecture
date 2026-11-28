"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface SessionGuardProps {
  expires: number;
  serverTime: number;
  viewer: string | null;
  signInPath?: string;
  adminOnly?: boolean;
  children: ReactNode;
}

export function SessionGuard({
  expires, serverTime, viewer, signInPath = "/access", adminOnly = false, children,
}: SessionGuardProps) {
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = content.current;
    if (!container) return;

    let stopped = false;
    let checking = false;
    let timeout: number;
    let deadline = performance.now() + (expires - serverTime);
    const controller = new AbortController();

    function hide() {
      if (container) container.hidden = true;
    }

    function leave(destination: string) {
      if (stopped) return;
      stopped = true;
      hide();
      window.location.replace(destination);
    }

    function scheduleExpiry() {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(
        () => leave(signInPath),
        Math.max(0, deadline - performance.now()),
      );
    }

    async function check() {
      if (stopped || checking) return;
      if (performance.now() >= deadline) {
        leave(signInPath);
        return;
      }
      checking = true;
      try {
        const started = performance.now();
        const response = await fetch(adminOnly ? "/api/access/session?admin=1" : "/api/access/session", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status === 401) {
          leave(signInPath);
          return;
        }
        if (!response.ok) return;

        const current: { viewer: string | null; remaining: number } = await response.json();
        if (stopped) return;
        if (current.viewer !== viewer) {
          leave(signInPath);
          return;
        }

        deadline = Math.min(deadline, started + current.remaining);
        if (performance.now() >= deadline) {
          leave(signInPath);
          return;
        }
        scheduleExpiry();
        if (container) container.hidden = false;
      } catch {
        // The local expiry still applies if the network drops.
      } finally {
        checking = false;
      }
    }

    scheduleExpiry();
    const interval = window.setInterval(check, 5000);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    window.addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", check);
    void check();

    return () => {
      stopped = true;
      controller.abort();
      window.clearTimeout(timeout);
      window.clearInterval(interval);
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", check);
    };
  }, [adminOnly, expires, serverTime, signInPath, viewer]);

  return <div ref={content}>{children}</div>;
}
