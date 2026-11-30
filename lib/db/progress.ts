// The readiness meter's data and the student's goals. As in attempts.ts,
// every function takes the signed-in user's id from the session, and every
// query is limited to that user's rows.
import { familyOf, getExam } from "../content";
import type { Exam } from "../content/types";
import type { Difficulty } from "../content/variant";
import {
  type AttemptRecord,
  type QuestionRecord,
  type QuestionRef,
  type Readiness,
  attemptsToFirmUp,
  displayPercent,
  examResults,
  readiness,
  servedIn,
  slotOf,
} from "../stats/readiness";
import { InvalidInput, isUuid } from "./attempts";
import type { Queryable } from "./db";

export const GOAL_MIN = 50;
export const GOAL_MAX = 100;

/** Everything the meter needs for one user: their attempts, and every result in them (only submitted ones in the window are scored). */
export type History = { attempts: (AttemptRecord & { examId: string })[]; records: QuestionRecord[] };

export async function loadHistory(db: Queryable, userId: string): Promise<History> {
  const attempts = await db.query<{
    id: string;
    exam_id: string;
    started_at: Date;
    submitted_at: Date | null;
    timed: boolean;
    last_result_at: Date | null;
  }>(
    `select a.id, a.exam_id, a.started_at, a.submitted_at, a.timed,
       (select max(r.updated_at) from question_results r where r.attempt_id = a.id) as last_result_at
     from attempts a where a.user_id = $1`,
    [userId],
  );
  // Results from every attempt: unsubmitted ones decide only what counts as served (3.7).
  const records = await db.query<{ attempt_id: string; question_id: string; points: number; max_points: number; active: boolean }>(
    `select r.attempt_id, r.question_id, r.points, r.max_points,
       (coalesce(r.active_ms, 0) > 0 or coalesce(r.runs, 0) > 0 or coalesce(r.tests, 0) > 0) as active
     from question_results r join attempts a on a.id = r.attempt_id
     where a.user_id = $1`,
    [userId],
  );
  return {
    attempts: attempts.rows.map((a) => ({
      id: a.id,
      examId: a.exam_id,
      startedAt: a.started_at.getTime(),
      submittedAt: a.submitted_at?.getTime() ?? null,
      timed: a.timed,
      lastActivityAt: a.last_result_at?.getTime() ?? null,
    })),
    records: records.rows.map((r) => ({
      attemptId: r.attempt_id,
      questionId: r.question_id,
      points: r.points,
      maxPoints: r.max_points,
      active: r.active,
    })),
  };
}

/** The questions an attempt had, with their difficulty: its exam's (a version's, on a ladder exam). */
const questionsOf = (examId: string): QuestionRef[] =>
  (getExam(examId)?.questions ?? []).map((q) => ({ id: q.id, ...(q.meta.difficulty ? { difficulty: q.meta.difficulty } : {}) }));

/** An exam's attempts, with the questions each had: on a ladder exam, the attempts at every version. */
function familyAttempts(exam: Exam, history: History) {
  return history.attempts
    .filter((a) => a.examId === exam.id || getExam(a.examId)?.version?.family === exam.id)
    .map((a) => ({ ...a, questionIds: questionsOf(a.examId).map((q) => q.id) }));
}

/**
 * One exam's meter from a user's history, optionally leaving one attempt out
 * (to show what it changed). A ladder exam's meter (Midterm 4) takes every
 * version's attempts; a version's is its exam's.
 */
export function examReadiness(exam: Exam, history: History, now: number, without?: string): Readiness {
  const family = exam.version ? (getExam(familyOf(exam)) ?? exam) : exam;
  const attempts = familyAttempts(family, history).filter((a) => a.id !== without);
  const records = history.records.filter((r) => r.attemptId !== without);
  const slots = family.questions.map((q) => ({ key: slotOf(q.id), points: q.meta.points }));
  return readiness(slots, examResults((a) => questionsOf(a.examId), attempts, records, now));
}

/**
 * Whether the next attempt at this exam would be all repeats: every question
 * already served by some attempt (servedIn); on a ladder exam, every question
 * of every version that can be taken. Partly served counts as not yet, so the
 * "more attempts" count errs towards fewer.
 */
export function servedBefore(exam: Exam, history: History): boolean {
  const attempts = familyAttempts(exam, history);
  const offered = exam.versions
    ? exam.versions.filter((v) => v.available).flatMap((v) => questionsOf(v.id).map((q) => q.id))
    : exam.questions.map((q) => q.id);
  return offered.every((id) => attempts.some((a) => servedIn(a, id, history.records)));
}

/** The meter before and after one submitted attempt of the user's, for its score report; null if it is not theirs or not submitted. */
export async function readinessChange(db: Queryable, userId: string, attemptId: string, now = Date.now()) {
  const history = await loadHistory(db, userId);
  const attempt = history.attempts.find((a) => a.id === attemptId);
  const exam = attempt && getExam(attempt.examId);
  if (!attempt || attempt.submittedAt === null || !exam) return null;
  return {
    before: displayPercent(examReadiness(exam, history, now, attemptId)),
    after: displayPercent(examReadiness(exam, history, now)),
  };
}

// ---- Goals ----------------------------------------------------------------

export type Goal = { examId: string; target: number; createdAt: number; reachedAt: number | null };

export async function listGoals(db: Queryable, userId: string): Promise<Goal[]> {
  const { rows } = await db.query<{ exam_id: string; target: number; created_at: Date; reached_at: Date | null }>(
    `select exam_id, target, created_at, reached_at from goals where user_id = $1`,
    [userId],
  );
  return rows.map((r) => ({ examId: r.exam_id, target: r.target, createdAt: r.created_at.getTime(), reachedAt: r.reached_at?.getTime() ?? null }));
}

/** Sets or changes the user's goal for an exam. A different target is a new goal: not yet reached or celebrated. */
export async function setGoal(db: Queryable, userId: string, examId: unknown, target: unknown): Promise<Goal> {
  if (!isUuid(userId)) throw new InvalidInput("user: not signed in");
  if (typeof examId !== "string" || !getExam(examId)) throw new InvalidInput("goal: unknown exam");
  if (typeof target !== "number" || !Number.isInteger(target) || target < GOAL_MIN || target > GOAL_MAX) {
    throw new InvalidInput(`goal: a whole percentage from ${GOAL_MIN} to ${GOAL_MAX}`);
  }
  const { rows } = await db.query<{ exam_id: string; target: number; created_at: Date; reached_at: Date | null }>(
    `insert into goals (user_id, exam_id, target) values ($1, $2, $3)
     on conflict (user_id, exam_id) do update set
       target = excluded.target,
       reached_at = case when goals.target = excluded.target then goals.reached_at else null end
     returning exam_id, target, created_at, reached_at`,
    [userId, examId, target],
  );
  const r = rows[0];
  return { examId: r.exam_id, target: r.target, createdAt: r.created_at.getTime(), reachedAt: r.reached_at?.getTime() ?? null };
}

/**
 * Notes the goal as reached, once: true only for the call that set it (so
 * the celebration plays exactly once), false if it was already reached or
 * the target has since changed.
 */
export async function markGoalReached(db: Queryable, userId: string, examId: string, target: number): Promise<boolean> {
  if (!isUuid(userId)) return false;
  const { rows } = await db.query<{ exam_id: string }>(
    `update goals set reached_at = now()
     where user_id = $1 and exam_id = $2 and target = $3 and reached_at is null
     returning exam_id`,
    [userId, examId, target],
  );
  return rows.length > 0;
}

// ---- One card on the Progress page ----------------------------------------

export type CardSlot = {
  number: number;
  title: string;
  topics: string[];
  points: number;
  /** e_s, 0 to 1. */
  estimate: number;
  weight: number;
  noData: boolean;
  /** P_s · (1 − e_s). */
  recoverable: number;
  results: { percent: number; weight: number; isNew: boolean; timed: boolean; ageDays: number; difficulty?: Difficulty }[];
};

export type ProgressCardData = {
  examId: string;
  title: string;
  /** What goalState needs, client side, when the goal changes. */
  readiness: Pick<Readiness, "expected" | "maxPoints" | "avgW" | "h" | "early">;
  percent: number;
  /** Half-width of the range in percentage points (the handoff's h is for a 100-point exam). */
  band: number;
  /** More timed attempts that would end the early estimate; 0 once it is firm. */
  attemptsNeeded: number;
  /** Whether earlier attempts served every question: the next one is all repeats. */
  served: boolean;
  slots: CardSlot[];
  goal: { target: number; reachedAt: number | null } | null;
  /** A ladder exam (Midterm 4 on): every version counts, weighted by difficulty. */
  ladder: boolean;
};

export function progressCard(exam: Exam, history: History, goal: Goal | undefined, now: number): ProgressCardData {
  const r = examReadiness(exam, history, now);
  const served = servedBefore(exam, history);
  return {
    examId: exam.id,
    title: exam.meta.title,
    readiness: { expected: r.expected, maxPoints: r.maxPoints, avgW: r.avgW, h: r.h, early: r.early },
    percent: displayPercent(r),
    band: r.h,
    attemptsNeeded: attemptsToFirmUp(r.avgW, served),
    served,
    slots: r.slots.map((s, i) => ({
      number: i + 1,
      title: exam.questions[i].meta.title,
      topics: exam.questions[i].meta.topics ?? [],
      points: s.points,
      estimate: s.e,
      weight: s.W,
      noData: s.noData,
      recoverable: s.recoverable,
      results: s.results.map((x) => ({
        percent: Math.round(x.f * 100),
        weight: x.w,
        isNew: x.isNew,
        timed: x.timed,
        ageDays: x.ageDays,
        ...(x.difficulty ? { difficulty: x.difficulty } : {}),
      })),
    })),
    goal: goal ? { target: goal.target, reachedAt: goal.reachedAt } : null,
    ladder: Boolean(exam.versions),
  };
}
