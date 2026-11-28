"use client";

import { useEffect, useState } from "react";

const AMBER = [245, 158, 11];
const GREEN = [16, 185, 129];

/** Amber far from the goal, green at it (or, with no goal, as the score rises). */
export function meterColour(percent: number, goal: number | null): string {
  const t = goal === null ? clamp((percent - 40) / 45) : clamp((percent - (goal - 25)) / 25);
  const [r, g, b] = AMBER.map((a, i) => Math.round(a + (GREEN[i] - a) * t));
  return `rgb(${r}, ${g}, ${b})`;
}

const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

/** Whether to skip motion: the visitor asked for less. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the preference is known only in the browser
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

// A half circle, left to right, measured 0 to 100 along its length.
const CX = 120;
const CY = 120;
const R = 96;
const ARC = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;
const at = (percent: number, radius: number) => {
  const angle = Math.PI * (1 - percent / 100);
  return [CX + radius * Math.cos(angle), CY - radius * Math.sin(angle)] as const;
};

type Props = {
  /** The expected score as a percentage of the exam. */
  percent: number;
  /** Half-width of the range, in percentage points. */
  band: number;
  goal: number | null;
  /** A label for screen readers: what is measured. */
  label: string;
};

/**
 * The meter: a large arc filled to the expected score, the ± range as a
 * shaded band, and the goal as a line across it. The fill runs up from 0
 * and the number counts up when it first shows, unless the visitor prefers
 * reduced motion; the colour moves from amber to green near the goal.
 */
export function ReadinessMeter({ percent, band, goal, label }: Props) {
  const reduced = useReducedMotion();
  // The fill starts empty and grows once mounted (a CSS transition).
  const [drawn, setDrawn] = useState(0);
  const [counted, setCounted] = useState(0);

  useEffect(() => {
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no animation: the end state at once
      setDrawn(percent);
      setCounted(percent);
      return;
    }
    const frame = requestAnimationFrame(() => setDrawn(percent));
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = clamp((t - start) / 1200);
      setCounted(Math.round(percent * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(raf);
    };
  }, [percent, reduced]);

  const low = clamp(percent - band, 0, 100);
  const high = clamp(percent + band, 0, 100);
  const colour = meterColour(percent, goal);
  const [gx1, gy1] = goal === null ? [0, 0] : at(goal, R - 16);
  const [gx2, gy2] = goal === null ? [0, 0] : at(goal, R + 16);

  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${label}: expected ${percent} out of 100, range ${Math.round(low)} to ${Math.round(high)}${goal === null ? "" : `, goal ${goal}`}`}
      data-testid="meter"
      data-value={percent}
      className="relative mx-auto w-full max-w-[18rem]"
    >
      <svg viewBox="0 0 240 132" className="block w-full" aria-hidden>
        <path d={ARC} pathLength={100} fill="none" stroke="#2d2d2d" strokeWidth={18} />
        {/* The range: wider and faint, behind the fill. */}
        <path
          data-testid="meter-band"
          d={ARC}
          pathLength={100}
          fill="none"
          stroke={colour}
          strokeOpacity={0.22}
          strokeWidth={30}
          strokeDasharray={`${high - low} 1000`}
          strokeDashoffset={-low}
        />
        <path
          d={ARC}
          pathLength={100}
          fill="none"
          stroke={colour}
          strokeWidth={18}
          strokeDasharray="100 1000"
          strokeDashoffset={100 - drawn}
          className={reduced ? undefined : "transition-[stroke-dashoffset,stroke] duration-[1200ms] ease-out"}
        />
        {goal !== null && (
          <g data-testid="meter-goal">
            <line x1={gx1} y1={gy1} x2={gx2} y2={gy2} stroke="#f5f5f5" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center">
        <span data-testid="meter-value" className="text-5xl font-semibold tabular-nums leading-none text-neutral-100">
          {counted}
        </span>
        <span className="mt-1 text-xs text-neutral-400">
          expected · <span data-testid="meter-range">{Math.round(low)}–{Math.round(high)}</span>
        </span>
      </div>
    </div>
  );
}
