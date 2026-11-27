"use client";

import { useCallback, useEffect, useRef } from "react";
import { ActiveTimeTracker } from "@/lib/stats/active-time";

/** How often the time so far is handed over (and so saved in the browser). */
const FLUSH_EVERY_MS = 5_000;

/**
 * Active time on one question (lib/stats/active-time.ts), measured on the
 * element the returned handlers are spread on: the editor and console. Only
 * when each event happened is used; no key or text is ever looked at.
 * onActive receives the time as it accrues, every few seconds, when the
 * question is left, and when the page is hidden or closed.
 */
export function useActiveTime(enabled: boolean, onActive: (ms: number) => void) {
  const tracker = useRef<ActiveTimeTracker | null>(null);
  const area = useRef<HTMLElement | null>(null);
  const report = useRef(onActive);
  useEffect(() => {
    report.current = onActive;
  });

  const flush = useCallback(() => {
    const ms = tracker.current?.take(Date.now()) ?? 0;
    if (ms > 0) report.current(ms);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const now = Date.now();
    tracker.current = new ActiveTimeTracker(now, {
      visible: document.visibilityState === "visible",
      focused: Boolean(area.current?.contains(document.activeElement)),
    });
    const onVisibility = () => {
      tracker.current?.setVisible(document.visibilityState === "visible", Date.now());
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    const timer = setInterval(flush, FLUSH_EVERY_MS);
    return () => {
      flush();
      tracker.current = null;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, [enabled, flush]);

  // Capture phase: the editor stops some key events from bubbling.
  const handlers = {
    ref: area,
    onFocusCapture: () => tracker.current?.focus(Date.now()),
    onBlurCapture: (e: React.FocusEvent<HTMLElement>) => {
      // Focus moving between the editor and the console stays inside.
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) tracker.current?.blur(Date.now());
    },
    onKeyDownCapture: () => tracker.current?.input(Date.now()),
    onPointerDownCapture: () => tracker.current?.input(Date.now()),
  };
  return { handlers, flush };
}
