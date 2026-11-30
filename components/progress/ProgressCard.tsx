"use client";

import { useEffect, useRef, useState } from "react";
import { celebrateGoalAction, setGoalAction } from "@/lib/actions/progress";
import type { ProgressCardData } from "@/lib/db/progress";
import { type GoalState, goalState } from "@/lib/stats/readiness";
import { Confetti } from "./Confetti";
import { ReadinessMeter } from "./ReadinessMeter";
import { difficultyLabel } from "@/lib/content/variant";

const PRESETS = [70, 80, 90];
const pointsWord = (n: number) => `${n} point${n === 1 ? "" : "s"}`;

/**
 * One exam on the Progress page: the meter, the goal (set or edit it), what
 * it would take to reach it, and how each slot's estimate is worked out.
 */
export function ProgressCard({ card }: { card: ProgressCardData }) {
  const [goal, setGoal] = useState(card.goal);
  const [editing, setEditing] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const asked = useRef<number | null>(null);

  // The state is worked out here too, so a new goal shows its state at once.
  const state: GoalState = goalState({ ...card.readiness, slots: [] }, goal?.target ?? null);
  const reached = state.kind === "reached";

  // Reached for the first time: the server checks and notes it, and only its first yes plays the burst.
  useEffect(() => {
    if (!reached || !goal || goal.reachedAt !== null || asked.current === goal.target) return;
    asked.current = goal.target;
    void celebrateGoalAction(card.examId).then((result) => {
      if (!result.ok || !result.first) return;
      setCelebrating(true);
      setGoal((g) => g && { ...g, reachedAt: Date.now() });
    });
  }, [reached, goal, card.examId]);

  const fastest = [...card.slots].sort((a, b) => b.recoverable - a.recoverable || a.number - b.number)[0];
  const gain = fastest && fastest.recoverable > 0.5 ? fastest : null;

  return (
    <section
      data-testid={`progress-card-${card.examId}`}
      data-goal-state={state.kind}
      aria-labelledby={`card-${card.examId}`}
      // Clipped, so the burst never widens the page on a phone.
      className="relative flex flex-col gap-5 overflow-hidden rounded border border-[#3c3c3c] bg-[#252526] p-5"
    >
      <header className="flex flex-wrap items-center gap-2">
        <h2 id={`card-${card.examId}`} className="mr-auto text-lg font-semibold text-neutral-100">
          {card.title}
        </h2>
        {card.readiness.early && (
          <span data-testid="early-estimate" className="rounded border border-amber-500/50 px-2 py-0.5 text-xs text-amber-300">
            Early estimate
          </span>
        )}
        {reached && (
          <span data-testid="goal-reached" className="rounded bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white">
            ✓ Goal reached
          </span>
        )}
      </header>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] sm:items-center">
        {/* The burst comes out of the meter. */}
        <div className="relative">
          <ReadinessMeter percent={card.percent} band={card.band} goal={goal?.target ?? null} label={`Readiness for ${card.title}`} />
          {celebrating && <Confetti />}
        </div>

        <div className="flex min-w-0 flex-col gap-3 text-sm text-neutral-300">
          <GoalControl
            examId={card.examId}
            goal={goal?.target ?? null}
            editing={editing}
            onEdit={setEditing}
            onSaved={(target) => {
              setGoal((g) => (g?.target === target ? g : { target, reachedAt: null }));
              asked.current = null;
              setEditing(false);
            }}
          />
          <p data-testid="progress-message">
            <Message state={state} />
            {gain && !reached && (
              <>
                {state.kind === "none" ? "" : " "}The fastest gain:{" "}
                <strong className="font-semibold text-neutral-100">
                  Q{gain.number} {gain.title}
                </strong>
                {gain.topics.length > 0 && ` (${gain.topics.join(", ")})`}, worth up to {pointsWord(Math.round(gain.recoverable))}.
              </>
            )}
          </p>
          {card.readiness.early && <EarlyNote card={card} />}
        </div>
      </div>

      <SlotBreakdown card={card} />
    </section>
  );
}

function Message({ state }: { state: GoalState }) {
  switch (state.kind) {
    case "reached":
      return <>You&apos;re at or above your goal, on a firm estimate. </>;
    case "early":
      return <>You&apos;re at your goal on this estimate; it counts as reached once the estimate is no longer early. </>;
    case "close":
    case "gap":
      return (
        <>
          {state.kind === "close" ? "Close: you're" : "You're"} about{" "}
          <strong data-testid="goal-gap" className="font-semibold text-neutral-100">
            {pointsWord(Math.max(1, Math.round(state.gap)))}
          </strong>{" "}
          from your goal.
        </>
      );
    default:
      return null;
  }
}

/** How much more it takes, from what the student can actually take: one version of each question, so repeats count half. */
function EarlyNote({ card }: { card: ProgressCardData }) {
  const n = card.attemptsNeeded;
  const attempts = `${n} more timed attempt${n === 1 ? "" : "s"}`;
  return (
    <p data-testid="early-note" className="text-xs leading-relaxed text-neutral-400">
      {card.readiness.avgW === 0
        ? `No submitted attempts in the last 30 days, so every question sits at 50% (no data yet). `
        : "Based on little recent work, so the range is wide. "}
      About <strong className="font-semibold text-neutral-200">{attempts}</strong> at this exam would firm it up.
      {card.served || n > 1 ? " This exam has one version of each question so far, so after your first attempt each one counts half." : ""}
    </p>
  );
}

function GoalControl(props: { examId: string; goal: number | null; editing: boolean; onEdit: (on: boolean) => void; onSaved: (target: number) => void }) {
  const { examId, goal, editing, onEdit, onSaved } = props;
  const [custom, setCustom] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(target: number) {
    setSaving(true);
    setError(null);
    const result = await setGoalAction(examId, target).catch(() => null);
    setSaving(false);
    if (result?.ok) onSaved(result.goal.target);
    else setError(result && !result.ok ? result.error : "The server could not be reached.");
  }

  if (!editing) {
    return goal === null ? (
      <div>
        <button
          type="button"
          data-testid="set-goal"
          onClick={() => onEdit(true)}
          className="rounded bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500"
        >
          Set a goal
        </button>
      </div>
    ) : (
      <p className="flex items-baseline gap-3">
        <span>
          Goal: <strong data-testid="goal-value" className="text-base font-semibold text-neutral-100">{goal}</strong>
        </span>
        <button type="button" data-testid="edit-goal" onClick={() => onEdit(true)} className="text-xs text-neutral-400 underline hover:text-neutral-200">
          Change
        </button>
      </p>
    );
  }

  const customValue = Number(custom);
  const customOk = custom !== "" && Number.isInteger(customValue) && customValue >= 50 && customValue <= 100;
  return (
    <form
      data-testid="goal-form"
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (customOk) void save(customValue);
      }}
    >
      <span className="text-xs text-neutral-400">Your goal on this exam, as a score out of 100:</span>
      <div className="flex flex-wrap items-center gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            data-testid={`goal-preset-${p}`}
            disabled={saving}
            aria-pressed={goal === p}
            onClick={() => void save(p)}
            className={`rounded border px-3 py-1 tabular-nums disabled:opacity-50 ${
              goal === p ? "border-emerald-600 bg-emerald-600/20 text-neutral-100" : "border-[#4a4a4a] text-neutral-200 hover:bg-[#2d2d2d]"
            }`}
          >
            {p}
          </button>
        ))}
        <input
          data-testid="goal-custom"
          aria-label="Custom goal, 50 to 100"
          inputMode="numeric"
          placeholder="50–100"
          value={custom}
          onChange={(e) => setCustom(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
          className="w-20 rounded border border-[#4a4a4a] bg-[#1e1e1e] px-2 py-1 tabular-nums text-neutral-100"
        />
        <button
          type="submit"
          data-testid="goal-save"
          disabled={saving || !customOk}
          className="rounded border border-[#4a4a4a] px-3 py-1 text-neutral-200 hover:bg-[#2d2d2d] disabled:opacity-40"
        >
          Save
        </button>
        <button type="button" onClick={() => onEdit(false)} className="px-2 py-1 text-xs text-neutral-400 hover:text-neutral-200">
          Cancel
        </button>
      </div>
      {error && <span className="text-xs text-rose-400">{error}</span>}
    </form>
  );
}

const ago = (days: number) => (days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`);

/** Each slot: its points, estimate and weight, and the results behind them. */
function SlotBreakdown({ card }: { card: ProgressCardData }) {
  return (
    <details data-testid="slot-breakdown" className="group rounded border border-[#3c3c3c] bg-[#1f1f1f]">
      <summary className="cursor-pointer select-none px-4 py-2.5 text-sm text-neutral-300 hover:bg-white/5">
        How this is worked out
      </summary>
      <div className="border-t border-[#3c3c3c] px-4 py-3 text-xs text-neutral-400">
        <p className="mb-3 leading-relaxed">
          Each question&apos;s estimate is the weighted average of your results on it from submitted attempts in the last 30
          days: a first try counts 1, a repeat 0.5, untimed × 0.8, halving every 14 days.
          {card.ladder && " Every version counts: an easy question × 0.5, a hard one × 0.75."} A question with no results counts
          as 50%. The expected score adds up points × estimate.
        </p>
        <ul className="flex flex-col divide-y divide-[#3c3c3c]">
          {card.slots.map((s) => (
            <li key={s.number} data-testid={`slot-row-${s.number}`} className="flex flex-col gap-1 py-2">
              <div className="flex items-baseline gap-3">
                <span className="min-w-0 flex-1 truncate text-sm text-neutral-200">
                  Q{s.number} {s.title}
                </span>
                <span className="shrink-0 tabular-nums">{s.points} pts</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span data-testid="slot-estimate" className="whitespace-nowrap">
                  {s.noData ? "no data yet" : `Estimate ${Math.round(s.estimate * 100)}%`}
                </span>
                <span className="whitespace-nowrap tabular-nums">Weight {s.weight.toFixed(2)}</span>
              </div>
              {s.results.length > 0 && (
                <ul className="flex flex-col gap-0.5 text-[11px] text-neutral-500">
                  {s.results.map((r, i) => (
                    <li key={i} data-testid="slot-result" className="tabular-nums">
                      {r.percent}% · {r.difficulty && <span data-testid="slot-result-difficulty">{difficultyLabel(r.difficulty)} · </span>}
                      {r.timed ? "timed" : "untimed"} · {r.isNew ? "first try" : "repeat"} · {ago(r.ageDays)} · weight{" "}
                      {r.weight.toFixed(2)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
