"use client";

// A small card offering to set a goal for an exam the student has none for:
// on Midterm 4's version page, and on the exam list for the first of
// Midterms 1 to 3 without a goal (their exam page opens the workspace
// straight away, and the nudge never shows there or during an attempt).
// It appears after a second, without taking focus. "Not now" hides it for
// that exam for 7 days, and a second "Not now" for good; the dismissal is
// kept in this browser, per user and exam.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { setGoalAction } from "@/lib/actions/progress";

export type NudgeExam = { id: string; title: string };

const SHOW_AFTER_MS = 1000;
const FADE_AFTER_MS = 4000;
/** How long the fade out takes (globals.css, .goal-nudge-out); none with reduced motion. */
const FADE_MS = 400;
const SNOOZE_MS = 7 * 24 * 60 * 60_000;
const PRESETS = [70, 80, 90];
const GOAL_MIN = 50;
const GOAL_MAX = 100;

/** What "Not now" has recorded for one exam: how many times, and until when it stays hidden (null: for good). */
type Dismissal = { count: number; until: number | null };

export const nudgeKey = (userId: string, examId: string) => `sivaku:goal-nudge:v1:${userId}:${examId}`;

function readDismissal(userId: string, examId: string): Dismissal | null {
  try {
    const raw = window.localStorage.getItem(nudgeKey(userId, examId));
    if (!raw) return null;
    const value = JSON.parse(raw) as Dismissal;
    return typeof value?.count === "number" ? value : null;
  } catch {
    return null;
  }
}

function writeDismissal(userId: string, examId: string, value: Dismissal) {
  try {
    window.localStorage.setItem(nudgeKey(userId, examId), JSON.stringify(value));
  } catch {
    // Storage blocked: the nudge simply shows again next time.
  }
}

/** Hidden by "Not now": for 7 days after the first, for good after the second. */
function dismissed(userId: string, examId: string, now: number): boolean {
  const d = readDismissal(userId, examId);
  if (!d) return false;
  return d.until === null || now < d.until;
}

/**
 * The nudge for the first of these exams that has not been dismissed. The
 * page passes only exams the student has no goal for.
 */
export function GoalNudge({ userId, exams }: { userId: string; exams: NudgeExam[] }) {
  const [exam, setExam] = useState<NudgeExam | null>(null);
  const [phase, setPhase] = useState<"hidden" | "asking" | "custom" | "saving" | "saved" | "fading" | "gone">("hidden");
  const [custom, setCustom] = useState("");
  const [saved, setSaved] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const now = Date.now();
    const first = exams.find((e) => !dismissed(userId, e.id, now)) ?? null;
    if (!first) return;
    const timer = window.setTimeout(() => {
      setExam(first);
      setPhase("asking");
    }, SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [userId, exams]);

  const notNow = useCallback(() => {
    if (!exam) return;
    const before = readDismissal(userId, exam.id);
    const count = (before?.count ?? 0) + 1;
    writeDismissal(userId, exam.id, { count, until: count >= 2 ? null : Date.now() + SNOOZE_MS });
    setPhase("gone");
  }, [exam, userId]);

  // Escape is "Not now" while the nudge is asking (not once a goal is being saved or was saved).
  useEffect(() => {
    if (phase !== "asking" && phase !== "custom") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") notNow();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, notNow]);

  // After "Goal saved", the card fades out by itself.
  useEffect(() => {
    if (phase !== "saved" && phase !== "fading") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => setPhase(phase === "saved" && !reduced ? "fading" : "gone"),
      phase === "saved" ? FADE_AFTER_MS : FADE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  async function save(target: number) {
    if (!exam) return;
    setError(null);
    setPhase("saving");
    const result = await setGoalAction(exam.id, target).catch(() => null);
    if (result?.ok) {
      setSaved(result.goal.target);
      setPhase("saved");
    } else {
      setError(result && !result.ok ? result.error : "The goal could not be saved just now. Try again.");
      setPhase("asking");
    }
  }

  const customValue = Number(custom);
  const customValid = custom !== "" && Number.isInteger(customValue) && customValue >= GOAL_MIN && customValue <= GOAL_MAX;

  if (!exam || phase === "hidden" || phase === "gone") return null;

  return (
    <div
      ref={card}
      role="region"
      aria-label={`Set a goal for ${exam.title}`}
      aria-live="polite"
      data-testid="goal-nudge"
      data-exam={exam.id}
      data-theme="exam"
      className={`goal-nudge ${phase === "fading" ? "goal-nudge-out" : ""} fixed inset-x-0 bottom-0 z-40 border-t border-[#3c3c3c] bg-[#252526] p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] text-neutral-200 shadow-2xl sm:inset-x-auto sm:bottom-11 sm:left-4 sm:w-80 sm:rounded-lg sm:border sm:pb-4`}
    >
      {phase === "saved" || phase === "fading" ? (
        <div className="flex flex-col gap-2">
          <p data-testid="goal-nudge-saved" className="text-sm font-semibold text-neutral-100">
            Goal saved: {saved}%
          </p>
          <Link href="/progress" data-testid="goal-nudge-progress" className="text-sm text-emerald-400 underline hover:text-emerald-300">
            See your progress
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-neutral-300">
            <strong className="font-semibold text-neutral-100">Set a goal for {exam.title}?</strong> Your readiness meter will
            track how close you are.
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Goal">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                data-testid={`goal-nudge-${p}`}
                disabled={phase === "saving"}
                onClick={() => void save(p)}
                className="rounded border border-[#4a4a4a] px-3 py-1 text-sm tabular-nums text-neutral-100 hover:border-emerald-500 hover:bg-[#2d2d2d] disabled:opacity-50"
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              data-testid="goal-nudge-custom"
              aria-expanded={phase === "custom"}
              disabled={phase === "saving"}
              onClick={() => setPhase(phase === "custom" ? "asking" : "custom")}
              className="rounded border border-[#4a4a4a] px-3 py-1 text-sm text-neutral-100 hover:border-emerald-500 hover:bg-[#2d2d2d] disabled:opacity-50"
            >
              Custom
            </button>
          </div>
          {phase === "custom" && (
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (customValid) void save(customValue);
              }}
            >
              <input
                data-testid="goal-nudge-custom-input"
                aria-label={`Custom goal, ${GOAL_MIN} to ${GOAL_MAX}`}
                inputMode="numeric"
                placeholder={`${GOAL_MIN}–${GOAL_MAX}`}
                value={custom}
                onChange={(e) => setCustom(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
                className="w-20 rounded border border-[#4a4a4a] bg-[#1e1e1e] px-2 py-1 text-sm tabular-nums text-neutral-100"
              />
              <span className="text-sm text-neutral-400">%</span>
              <button
                type="submit"
                data-testid="goal-nudge-save"
                disabled={!customValid}
                className="rounded bg-emerald-600 px-3 py-1 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                Save
              </button>
            </form>
          )}
          {error && (
            <p role="alert" className="text-xs text-rose-400">
              {error}
            </p>
          )}
          <button
            type="button"
            data-testid="goal-nudge-not-now"
            onClick={notNow}
            className="self-start text-sm text-neutral-400 underline hover:text-neutral-200"
          >
            Not now
          </button>
        </div>
      )}
    </div>
  );
}
