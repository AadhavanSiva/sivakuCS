// The readiness meter (design handoff, section 3; it overrides V2 plan
// section 8 where they differ): the student's expected score on a fresh
// exam today, with a range. An estimate, never called a probability.
//
// Pure functions only, so the worked examples in 3.6 are unit tests.
//
// One change from the handoff, agreed in the Part F review: 3.7's "served"
// is narrowed. An earlier attempt served a question only if that question
// had activity in it (active time > 0, a Run, or a Test), or the attempt
// stayed open at least 2 minutes (started_at to its last activity or
// submission). Otherwise it doesn't make later results repeats. See servedIn.
//
// And from exam specs section 11 (Midterm 4's difficulty ladder): a result's
// weight has a difficulty factor d (DIFFICULTY_WEIGHT), and all of a ladder
// exam's versions feed its one meter.

import { type Difficulty, slotOf } from "../content/variant";

const DAY_MS = 24 * 60 * 60_000;

/** 3.1: results older than this are ignored. */
export const WINDOW_DAYS = 30;
/** 3.2: a result's weight halves every this many days. */
export const HALF_LIFE_DAYS = 14;
/** 3.2 and 3.7: a repeat counts this much of a first try. Change only this to make repeats matter less. */
export const REPEAT_WEIGHT = 0.5;
/** 3.2: an untimed attempt counts this much of a timed one. */
export const UNTIMED_WEIGHT = 0.8;
/** 3.3: a slot with no results is estimated at half marks ("no data yet"). */
export const NO_DATA_ESTIMATE = 0.5;
/** 3.4 and 3.5: below this mean slot weight the meter is an "early estimate", and a goal is not yet reached. */
export const CONFIDENT_AVG_W = 1.5;
/** 3.5: "close" is within this many points below the goal. */
export const CLOSE_POINTS = 5;
/** 3.7, as refined in review: an attempt open at least this long served all its questions. */
export const SERVED_OPEN_MS = 2 * 60_000;
/**
 * Exam specs section 11 (amends 3.2): the difficulty factor d in a result's
 * weight. Easy results count half, since passing them overstates readiness;
 * hard ones a bit less, since missing them understates it. A first guess, to
 * recalibrate once there's real data. A question with no difficulty
 * (Midterms 1 to 3) is medium, d = 1, so those meters don't change.
 */
export const DIFFICULTY_WEIGHT: Record<Difficulty, number> = { easy: 0.5, medium: 1.0, hard: 0.75 };

/** One slot of the exam: its questions' position in it and its points. */
export type SlotSpec = { key: string; points: number };

/** One question's result in a submitted attempt (3.1). */
export type SlotResult = {
  slot: string;
  /** Fraction of the question's points earned, 0 to 1; 0 for a question never opened. */
  f: number;
  /** The student had never been served this variant before this attempt (3.7). */
  isNew: boolean;
  timed: boolean;
  /** The question's difficulty; none is medium (section 11). */
  difficulty?: Difficulty;
  /** Whole days since the attempt was submitted. */
  ageDays: number;
  /** For showing the results behind an estimate. */
  attemptId?: string;
};

export type WeightedResult = SlotResult & { w: number };

export type SlotEstimate = {
  key: string;
  points: number;
  /** W_s: the slot's total weight. */
  W: number;
  /** e_s: the slot's estimate, 0 to 1 (0.5 with no data). */
  e: number;
  noData: boolean;
  /** P_s · (1 − e_s): points still to win on this slot. */
  recoverable: number;
  results: WeightedResult[];
};

export type Readiness = {
  /** Σ P_s · e_s, unrounded; round for display. */
  expected: number;
  /** Σ P_s: the exam's points. */
  maxPoints: number;
  /** Mean of W_s over the slots. */
  avgW: number;
  /** Half-width of the range, in points: max(3, 15 / (1 + avgW)). */
  h: number;
  /** avgW < 1.5: "Early estimate". */
  early: boolean;
  slots: SlotEstimate[];
};

/** 3.2 with section 11's difficulty factor: w = (new ? 1.0 : 0.5) × (timed ? 1.0 : 0.8) × d × 0.5^(age / 14). */
export function resultWeight(r: Pick<SlotResult, "isNew" | "timed" | "ageDays" | "difficulty">): number {
  const d = DIFFICULTY_WEIGHT[r.difficulty ?? "medium"];
  return (r.isNew ? 1 : REPEAT_WEIGHT) * (r.timed ? 1 : UNTIMED_WEIGHT) * d * 0.5 ** (r.ageDays / HALF_LIFE_DAYS);
}

/** 3.3 and 3.4, over the exam's slots in order. Results for other slots are ignored. */
export function readiness(slots: SlotSpec[], results: SlotResult[]): Readiness {
  const estimates = slots.map((slot): SlotEstimate => {
    const weighted = results.filter((r) => r.slot === slot.key).map((r) => ({ ...r, w: resultWeight(r) }));
    const W = weighted.reduce((sum, r) => sum + r.w, 0);
    const e = W > 0 ? weighted.reduce((sum, r) => sum + r.w * r.f, 0) / W : NO_DATA_ESTIMATE;
    return { key: slot.key, points: slot.points, W, e, noData: W === 0, recoverable: slot.points * (1 - e), results: weighted };
  });
  const avgW = estimates.length ? estimates.reduce((sum, s) => sum + s.W, 0) / estimates.length : 0;
  return {
    expected: estimates.reduce((sum, s) => sum + s.points * s.e, 0),
    maxPoints: slots.reduce((sum, s) => sum + s.points, 0),
    avgW,
    h: Math.max(3, 15 / (1 + avgW)),
    early: avgW < CONFIDENT_AVG_W,
    slots: estimates,
  };
}

// ---- From stored attempts to results (3.1, 3.7) ----------------------------

/** "cs180/midterm-1/slot-09/variant-a" → "cs180/midterm-1/slot-09": a version's slot (lib/content/variant.ts). */
export { slotOf };

export type AttemptRecord = {
  id: string;
  startedAt: number;
  submittedAt: number | null;
  timed: boolean;
  /** When a result in it was last saved (a Test or Submit); null with none. */
  lastActivityAt?: number | null;
  /**
   * The questions its exam had (a version of a ladder exam has only that
   * version's): an attempt open 2 minutes served these, not every question.
   * Left out, any question (one version per slot, as on Midterms 1 to 3).
   */
  questionIds?: string[];
};

/** A question as the meter needs it: its id and, on a ladder exam, its difficulty. */
export type QuestionRef = { id: string; difficulty?: Difficulty };
export type QuestionRecord = {
  attemptId: string;
  questionId: string;
  points: number;
  maxPoints: number;
  /** The question had activity in the attempt: active time above 0, a Run, or a Test. */
  active?: boolean;
};

/**
 * Whether an attempt served a question (3.7, refined in review so a mis-click
 * doesn't cost a student their first tries). It did only if either
 *   (a) that question had activity in it: active time > 0, a Run, or a Test; or
 *   (b) the attempt stayed open at least 2 minutes, from started_at to its
 *       last activity (its last saved result) or its submission.
 * So an attempt abandoned after 10 seconds serves nothing, and one abandoned
 * after Testing only Q3 (within 2 minutes) serves only Q3. An attempt that
 * leaves nothing on the server (no Test, never submitted) has no known last
 * activity, so it serves only by (a), which it can't: it serves nothing.
 *
 * The same rule is SQL in lib/db/attempts.ts (REPEAT_SQL), for the score
 * report's New badge and the stored repeat flag; keep the two in step.
 */
export function servedIn(attempt: AttemptRecord, questionId: string, records: QuestionRecord[]): boolean {
  if (records.some((r) => r.attemptId === attempt.id && r.questionId === questionId && r.active)) return true;
  if (attempt.questionIds && !attempt.questionIds.includes(questionId)) return false;
  const last = Math.max(attempt.submittedAt ?? -Infinity, attempt.lastActivityAt ?? -Infinity);
  return last - attempt.startedAt >= SERVED_OPEN_MS;
}

/**
 * One exam's results for the meter: every question of every attempt
 * submitted in the last 30 days (a timed attempt submitted when time ran
 * out counts; one never submitted does not), with 0 for a question that
 * has no result in it.
 *
 * New (3.7) is per question version, per student, forever: a result is a
 * repeat if any earlier attempt at the exam (any of its versions), submitted
 * or not, served that question (servedIn, which counts only the questions
 * an attempt had).
 *
 * `questions` are the questions each attempt had: the same list for every
 * attempt on an exam with one version, or per attempt for a ladder exam's
 * versions (each with its difficulty, for the weight).
 *
 * `records` holds every attempt's results, submitted or not, for servedIn;
 * only submitted attempts' results are scored.
 */
export function examResults<A extends AttemptRecord>(
  questions: (string | QuestionRef)[] | ((attempt: A) => (string | QuestionRef)[]),
  attempts: A[],
  records: QuestionRecord[],
  now: number,
): SlotResult[] {
  const results: SlotResult[] = [];
  for (const attempt of attempts) {
    if (attempt.submittedAt === null || now - attempt.submittedAt > WINDOW_DAYS * DAY_MS) continue;
    const earlier = attempts.filter((other) => other.id !== attempt.id && other.startedAt < attempt.startedAt);
    const ageDays = Math.max(0, Math.floor((now - attempt.submittedAt) / DAY_MS));
    const list = typeof questions === "function" ? questions(attempt) : questions;
    for (const question of list) {
      const { id: questionId, difficulty } = typeof question === "string" ? { id: question, difficulty: undefined } : question;
      const record = records.find((r) => r.attemptId === attempt.id && r.questionId === questionId);
      const f = record && record.maxPoints > 0 ? Math.min(Math.max(record.points / record.maxPoints, 0), 1) : 0;
      const isNew = !earlier.some((other) => servedIn(other, questionId, records));
      results.push({
        slot: slotOf(questionId),
        f,
        isNew,
        timed: attempt.timed,
        ...(difficulty ? { difficulty } : {}),
        ageDays,
        attemptId: attempt.id,
      });
    }
  }
  return results;
}

// ---- What to tell the student ----------------------------------------------

/**
 * How many more timed attempts, taken today, would bring avgW to 1.5. Each
 * adds its weight to every slot: 1.0 for a first try at the exam, then 0.5,
 * once every question has been served (on a ladder exam, every version's).
 * Counted as medium (d = 1): the benchmark. 0 when the estimate is no longer
 * early.
 */
export function attemptsToFirmUp(avgW: number, servedBefore: boolean): number {
  let w = avgW;
  let served = servedBefore;
  let n = 0;
  while (w < CONFIDENT_AVG_W - 1e-9) {
    w += served ? REPEAT_WEIGHT : 1;
    served = true;
    n++;
  }
  return n;
}

export type GoalState =
  | { kind: "none" }
  | { kind: "reached"; gap: number }
  /** At or above the goal, but the estimate is still early: not reached yet (3.5). */
  | { kind: "early"; gap: number }
  | { kind: "close"; gap: number }
  | { kind: "gap"; gap: number };

/**
 * 3.5, on the displayed (whole-number) score as a percentage of the exam,
 * so what the meter shows and what it says always agree. gap is in points
 * of the exam: goal − expected.
 */
export function goalState(r: Readiness, goalPercent: number | null): GoalState {
  if (goalPercent === null) return { kind: "none" };
  const shown = displayPercent(r);
  const gap = ((goalPercent - shown) * r.maxPoints) / 100;
  if (shown >= goalPercent) return r.avgW >= CONFIDENT_AVG_W ? { kind: "reached", gap } : { kind: "early", gap };
  return gap <= CLOSE_POINTS ? { kind: "close", gap } : { kind: "gap", gap };
}

/** The meter's number: the expected score as a whole percentage of the exam (the points, on a 100-point exam). */
export function displayPercent(r: Readiness): number {
  return r.maxPoints > 0 ? Math.round((r.expected / r.maxPoints) * 100) : 0;
}

/** 3.5: the slot with the most recoverable points, P_s · (1 − e_s), first in exam order on ties; null when none is left. */
export function fastestGain(r: Readiness): SlotEstimate | null {
  let best: SlotEstimate | null = null;
  for (const slot of r.slots) if (slot.recoverable > (best?.recoverable ?? 1e-9)) best = slot;
  return best;
}
