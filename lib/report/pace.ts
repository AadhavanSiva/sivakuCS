// The score report's numbers (V2 plan, section 6; design handoff, section 4).
// A question's time budget is its points × 0.6 minutes, so a 100-point
// exam's budgets total 60 minutes.

export const BUDGET_MINUTES_PER_POINT = 0.6;

/** A question's time budget in milliseconds. */
export function budgetMs(points: number): number {
  return Math.round(points * BUDGET_MINUTES_PER_POINT * 60_000);
}

export type Pace = "unrecorded" | "within" | "over" | "far-over";

/** Active time as a multiple of the budget; null when no time was recorded. */
export function paceRatio(activeMs: number | null, points: number): number | null {
  if (activeMs === null) return null;
  const budget = budgetMs(points);
  return budget > 0 ? activeMs / budget : null;
}

/** Within budget (up to and including 1×), over it, or more than twice over it. */
export function paceOf(activeMs: number | null, points: number): Pace {
  const ratio = paceRatio(activeMs, points);
  if (ratio === null) return "unrecorded";
  if (ratio <= 1) return "within";
  return ratio <= 2 ? "over" : "far-over";
}

/**
 * A multiple of the budget, to one decimal, rounded up: over budget never
 * reads "1.0×" (5m 00s against 4m 48s is 1.1×).
 */
export function formatRatio(ratio: number): string {
  return `${(Math.ceil(ratio * 10 - 1e-9) / 10).toFixed(1)}×`;
}

/** Points earned as a whole percentage of the points available; null when nothing was available. */
export function accuracyPercent(score: number, maxScore: number): number | null {
  return maxScore > 0 ? Math.round((score / maxScore) * 100) : null;
}

/** "+6 points", "−3 points", "No change", "+1 point". */
export function formatChange(change: number): string {
  if (change === 0) return "No change";
  const size = Math.abs(change);
  return `${change > 0 ? "+" : "−"}${size} point${size === 1 ? "" : "s"}`;
}

/** "45s", "4m 05s", "1h 02m". Rounded down to the second. */
export function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`;
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

/** A budget is a whole number of seconds: "6m", "4m 48s", "10m 48s". */
export function formatBudget(ms: number): string {
  const seconds = Math.round(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes}m` : `${minutes}m ${String(rest).padStart(2, "0")}s`;
}

/** The sum of the times that were recorded; null if none was. */
export function totalActiveMs(times: (number | null)[]): number | null {
  const recorded = times.filter((t): t is number => t !== null);
  return recorded.length === 0 ? null : recorded.reduce((a, b) => a + b, 0);
}
