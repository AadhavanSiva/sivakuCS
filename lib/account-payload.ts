// What the workspace sends to the account (lib/actions/attempts.ts): the
// attempt, each question's editable files, which cases passed, and how the
// question went (active time, Run and Test presses, first full pass). The
// server checks it and works out the points itself (lib/db/attempts.ts).
import { type AttemptState, type Checkpoint, type QuestionStats, type Submission, emptyStats } from "./attempt-storage";
import type { AttemptInput, CheckpointInput, OutcomeInput, StatsInput, SubmissionInput } from "./db/attempts";
import type { GradeResult } from "./grading/types";

/** The attempt as the account knows it; null before the timer question is answered. */
export function attemptInput(examId: string, attempt: AttemptState): AttemptInput | null {
  if (!attempt.timer) return null;
  return { id: attempt.id, examId, timed: attempt.timer.timed, startedAt: attempt.timer.startedAt };
}

const outcomeOf = (result: GradeResult): OutcomeInput => ({
  compiled: result.compiled,
  cases: result.cases.map((c) => ({ name: c.name, passed: c.passed })),
});

const statsOf = (stats: QuestionStats | undefined): StatsInput | undefined =>
  stats && { activeMs: stats.activeMs, runs: stats.runs, tests: stats.tests, firstFullPassMs: stats.firstFullPassMs ?? null };

export function checkpointInput(attempt: AttemptInput, questionId: string, checkpoint: Checkpoint, stats?: QuestionStats): CheckpointInput {
  return { attempt, question: { questionId, files: checkpoint.files, outcome: outcomeOf(checkpoint.result), stats: statsOf(stats) } };
}

export function submissionInput(attempt: AttemptInput, submission: Submission, stats: Record<string, QuestionStats> = {}): SubmissionInput {
  return {
    attempt,
    automatic: submission.automatic,
    questions: Object.entries(submission.results).map(([questionId, result]) => ({
      questionId,
      files: submission.files[questionId] ?? {},
      outcome: outcomeOf(result),
      stats: statsOf(stats[questionId]),
    })),
  };
}

/**
 * At Submit: a question that earns every point for the first time is
 * passed at the active time it has then.
 */
export function withSubmitPasses(stats: Record<string, QuestionStats>, results: Record<string, GradeResult>): Record<string, QuestionStats> {
  const next = { ...stats };
  for (const [id, result] of Object.entries(results)) {
    const s = next[id];
    if (s && s.firstFullPassMs === undefined && result.compiled && result.maxScore > 0 && result.score === result.maxScore) {
      next[id] = { ...s, firstFullPassMs: s.activeMs };
    }
  }
  return next;
}

/**
 * At Submit: every question gets figures, 0 for one never worked on, so the
 * report can tell "no time spent" from "time not recorded" (which only
 * results saved before V2 are).
 */
export function completeStats(stats: Record<string, QuestionStats>, questionIds: string[]): Record<string, QuestionStats> {
  return Object.fromEntries(questionIds.map((id) => [id, stats[id] ?? emptyStats()]));
}
