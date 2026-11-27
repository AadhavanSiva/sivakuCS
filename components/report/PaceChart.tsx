import { budgetMs, formatBudget, formatDuration, formatRatio, paceOf, paceRatio } from "@/lib/report/pace";
import type { ReportQuestion } from "@/lib/report/report";

/** The track runs from 0 to this many budgets; longer times stop at its end. */
const SCALE = 3;

/**
 * Question, bar, figures. On a phone the figures go on their own line under
 * the bar, so the bar keeps the full width; from sm up, a fixed column.
 */
const GRID = "grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 gap-y-0.5 sm:grid-cols-[2.5rem_minmax(0,1fr)_13rem]";

const FILL = { within: "bg-emerald-500", over: "bg-amber-400", "far-over": "bg-rose-500", unrecorded: "" } as const;

/**
 * Each question's active time against its budget (points × 0.6 minutes),
 * one thin bar per question on a shared scale of budgets: a tick marks the
 * budget and another twice it. Over budget is said in words as well as
 * colour; over twice the budget the row is tinted and the words are bold.
 */
export function PaceChart({ questions }: { questions: ReportQuestion[] }) {
  return (
    <div className="flex flex-col gap-1" role="list" aria-label="Active time per question against its budget">
      <div aria-hidden className={`${GRID} items-end pb-1 text-[11px] text-neutral-500`}>
        <span />
        <span className="relative h-4">
          <span className="absolute -translate-x-1/2" style={{ left: `${100 / SCALE}%` }}>
            budget
          </span>
          <span className="absolute -translate-x-1/2" style={{ left: `${200 / SCALE}%` }}>
            2×
          </span>
        </span>
        <span className="hidden sm:block" />
      </div>
      {questions.map((q) => (
        <PaceRow key={q.id} q={q} />
      ))}
    </div>
  );
}

function PaceRow({ q }: { q: ReportQuestion }) {
  const pace = paceOf(q.activeMs, q.maxPoints);
  const ratio = paceRatio(q.activeMs, q.maxPoints);
  const budget = formatBudget(budgetMs(q.maxPoints));
  const width = ratio === null ? 0 : Math.min(ratio / SCALE, 1) * 100;
  /** Some time to show: none recorded (before V2) or none spent gets no bar. */
  const timed = q.activeMs !== null && q.activeMs > 0;
  const label =
    !timed
      ? `Q${q.number}: no time recorded, budget ${budget}`
      : `Q${q.number}: ${formatDuration(q.activeMs ?? 0)} active, budget ${budget}${ratio !== null && ratio > 1 ? `, ${formatRatio(ratio)} budget` : ""}`;
  return (
    <div
      role="listitem"
      data-testid={`pace-q${q.number}`}
      data-pace={pace}
      title={label}
      aria-label={label}
      className={`${GRID} items-center rounded px-1 py-1 text-[13px] ${
        pace === "far-over" ? "bg-rose-500/10" : ""
      }`}
    >
      <span className="font-mono text-neutral-400">Q{q.number}</span>
      {timed ? (
        <span data-testid="pace-bar" className="relative h-2 min-w-0 rounded-full bg-[#2d2d2d]">
          <span data-testid="pace-fill" className={`absolute inset-y-0 left-0 rounded-full ${FILL[pace]}`} style={{ width: `${Math.max(width, 1.5)}%` }} />
          {/* The budget and twice it: thin and quiet. */}
          <span aria-hidden className="absolute -inset-y-1 w-px bg-neutral-400/70" style={{ left: `${100 / SCALE}%` }} />
          <span aria-hidden className="absolute -inset-y-1 w-px bg-neutral-500/40" style={{ left: `${200 / SCALE}%` }} />
        </span>
      ) : (
        // No bar for no time: an empty track would read as a measurement.
        <span />
      )}
      <span className="col-start-2 flex min-w-0 flex-wrap items-baseline gap-x-2 font-mono text-[12px] tabular-nums text-neutral-300 sm:col-start-auto sm:justify-end">
        {!timed ? (
          <span className="font-sans text-neutral-500">{q.activeMs === null ? "not recorded" : "No time recorded"}</span>
        ) : (
          <>
            <span>
              {formatDuration(q.activeMs ?? 0)} <span className="text-neutral-500">/ {budget}</span>
            </span>
            {pace === "over" && (
              <span data-testid="pace-status" className="font-sans text-neutral-200">
                <span aria-hidden className="text-amber-400">
                  ▲{" "}
                </span>
                {formatRatio(ratio!)}
              </span>
            )}
            {pace === "far-over" && (
              <span data-testid="pace-status" className="font-sans font-semibold text-neutral-100">
                <span aria-hidden className="text-rose-400">
                  ▲▲{" "}
                </span>
                {formatRatio(ratio!)}<span className="hidden sm:inline"> budget</span>
              </span>
            )}
          </>
        )}
      </span>
    </div>
  );
}
