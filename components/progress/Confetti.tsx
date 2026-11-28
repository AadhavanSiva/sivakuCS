"use client";

import { useEffect, useMemo, useState } from "react";

const COLOURS = ["#10b981", "#34d399", "#f59e0b", "#38bdf8", "#f472b6", "#f5f5f5"];
const PIECES = 42;
const LONGEST_MS = 2_200;

/**
 * A one-time burst over the meter when a goal is reached: plain CSS
 * (globals.css, .confetti-piece), gone after two seconds. Hidden under
 * prefers-reduced-motion.
 */
export function Confetti() {
  const [done, setDone] = useState(false);
  const pieces = useMemo(
    () =>
      Array.from({ length: PIECES }, (_, i) => {
        // Spread round a half circle upwards, then falling: seeded by position, so stable across renders.
        const spread = ((i * 137.5) % 360) / 360;
        const angle = Math.PI * (0.1 + 0.8 * spread);
        const reach = 90 + ((i * 53) % 110);
        return {
          dx: `${Math.round(Math.cos(angle) * reach * 1.6)}px`,
          dy: `${Math.round(-Math.sin(angle) * reach + 160)}px`,
          rot: `${(i * 97) % 720 - 360}deg`,
          delay: `${(i % 7) * 25}ms`,
          dur: `${1300 + ((i * 31) % 700)}ms`,
          colour: COLOURS[i % COLOURS.length],
        };
      }),
    [],
  );
  useEffect(() => {
    const timer = setTimeout(() => setDone(true), LONGEST_MS);
    return () => clearTimeout(timer);
  }, []);
  if (done) return null;
  return (
    <div data-testid="confetti" aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-0 w-0">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              background: p.colour,
              "--dx": p.dx,
              "--dy": p.dy,
              "--rot": p.rot,
              "--delay": p.delay,
              "--dur": p.dur,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
