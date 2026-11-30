// The score report's data (components/report/ScoreReport.tsx): built from
// the account for both the results page and My attempts, or, only while a
// submission has not reached the account yet, from this browser.
import type { AttemptState } from "../attempt-storage";
import type { Exam } from "../content/types";
import { type Difficulty, variantOf } from "../content/variant";
import type { AttemptDetail } from "../db/attempts";
import type { GradeResult } from "../grading/types";
import { paceOf } from "./pace";

export type ReportQuestion = {
  id: string;
  /** 1-based position in the exam. */
  number: number;
  title: string;
  maxPoints: number;
  topics: string[];
  /** On a ladder exam (Midterm 4 on): the question's difficulty, shown as a label. */
  difficulty?: Difficulty;
  /** null when the question was never tested or submitted in this attempt. */
  result: GradeResult | null;
  /** null when no time was recorded (attempts from before V2). */
  activeMs: number | null;
  runs: number | null;
  tests: number | null;
  firstFullPassMs: number | null;
  /** null when not known (a report built in the browser before it reached the account). */
  repeat: boolean | null;
  variant: string | null;
};

export type ReportData = {
  attemptId: string;
  examId: string;
  examTitle: string;
  /** The exam's time limit, for "of 60 min". */
  minutes: number;
  startedAt: number;
  /** null while the attempt is in progress. */
  submittedAt: number | null;
  timed: boolean;
  automatic: boolean;
  /** null while the attempt is in progress. */
  score: number | null;
  maxScore: number | null;
  /** The last attempt at this exam submitted before this one; null if none, undefined if not known. */
  previous: { score: number; maxScore: number } | null | undefined;
  questions: ReportQuestion[];
};

/** A stored result as the test-case view shows it: no reasons (the account keeps only pass or fail). */
function storedResult(stored: AttemptDetail["results"][number], exam: Exam | undefined): GradeResult {
  const question = exam?.questions.find((q) => q.id === stored.questionId);
  return {
    compiled: stored.compiled,
    compileOutput: stored.compiled ? undefined : "This code did not compile. (Compiler messages are not stored.)",
    cases: stored.cases.map((c) => ({
      ...c,
      sample: question?.tests.cases.find((t) => t.name === c.name)?.sample ?? false,
    })),
    passed: stored.cases.filter((c) => c.passed).length,
    total: stored.cases.length,
    score: stored.points,
    maxScore: stored.maxPoints,
  };
}

/** The exam's questions in order, or, if the exam has since been removed, whatever was stored. */
export function reportFromAccount(exam: Exam | undefined, detail: AttemptDetail): ReportData {
  const { attempt, results, previous } = detail;
  const ids = exam ? exam.questions.map((q) => q.id) : results.map((r) => r.questionId);
  return {
    attemptId: attempt.id,
    examId: attempt.examId,
    examTitle: exam?.meta.title ?? attempt.examId,
    minutes: exam?.meta.minutes ?? 60,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    timed: attempt.timed,
    automatic: attempt.automatic,
    score: attempt.submittedAt === null ? null : attempt.score,
    maxScore: attempt.submittedAt === null ? null : attempt.maxScore,
    previous: previous && { score: previous.score, maxScore: previous.maxScore },
    questions: ids.map((id, i) => {
      const question = exam?.questions.find((q) => q.id === id);
      const stored = results.find((r) => r.questionId === id);
      return {
        id,
        number: i + 1,
        title: question?.meta.title ?? id,
        maxPoints: question?.meta.points ?? stored?.maxPoints ?? 0,
        topics: question?.meta.topics ?? [],
        ...(question?.meta.difficulty ? { difficulty: question.meta.difficulty } : {}),
        result: stored ? storedResult(stored, exam) : null,
        activeMs: stored?.stats?.activeMs ?? null,
        runs: stored?.stats?.runs ?? null,
        tests: stored?.stats?.tests ?? null,
        firstFullPassMs: stored?.stats?.firstFullPassMs ?? null,
        repeat: stored ? stored.repeat : null,
        variant: stored?.variant ?? variantOf(id),
      };
    }),
  };
}

/** A submitted attempt from this browser alone: what the results page shows until it reaches the account. */
export function reportFromBrowser(exam: Exam, attempt: AttemptState): ReportData | null {
  const submission = attempt.submission;
  if (!submission || !attempt.timer) return null;
  return {
    attemptId: attempt.id,
    examId: exam.id,
    examTitle: exam.meta.title,
    minutes: exam.meta.minutes,
    startedAt: attempt.timer.startedAt,
    submittedAt: submission.at,
    timed: attempt.timer.timed,
    automatic: submission.automatic,
    score: submission.score,
    maxScore: submission.maxScore,
    previous: undefined,
    questions: exam.questions.map((q, i) => {
      const stats = attempt.stats[q.id];
      return {
        id: q.id,
        number: i + 1,
        title: q.meta.title,
        maxPoints: q.meta.points,
        topics: q.meta.topics ?? [],
        ...(q.meta.difficulty ? { difficulty: q.meta.difficulty } : {}),
        result: submission.results[q.id] ?? null,
        activeMs: stats?.activeMs ?? null,
        runs: stats?.runs ?? null,
        tests: stats?.tests ?? null,
        firstFullPassMs: stats?.firstFullPassMs ?? null,
        repeat: null,
        variant: variantOf(q.id),
      };
    }),
  };
}

/**
 * The account's report with this browser's results where it has them for
 * the same attempt: those keep a failed sample's reason and output.
 */
export function withBrowserResults(report: ReportData, attempt: AttemptState): ReportData {
  const results = attempt.id === report.attemptId ? attempt.submission?.results : undefined;
  if (!results) return report;
  return { ...report, questions: report.questions.map((q) => (results[q.id] ? { ...q, result: results[q.id] } : q)) };
}

// ---- Filters --------------------------------------------------------------

export type ReportFilter = {
  topic: string | null;
  /** Not full marks (or never tested). */
  missed: boolean;
  /** Over its time budget. */
  overBudget: boolean;
  seen: "all" | "new" | "repeat";
};

export const NO_FILTER: ReportFilter = { topic: null, missed: false, overBudget: false, seen: "all" };

export function isMissed(q: ReportQuestion): boolean {
  return !q.result || q.result.score < q.maxPoints;
}

export function isOverBudget(q: ReportQuestion): boolean {
  const pace = paceOf(q.activeMs, q.maxPoints);
  return pace === "over" || pace === "far-over";
}

/** The questions that pass every filter that is set. */
export function filterQuestions(questions: ReportQuestion[], filter: ReportFilter): ReportQuestion[] {
  return questions.filter(
    (q) =>
      (filter.topic === null || q.topics.includes(filter.topic)) &&
      (!filter.missed || isMissed(q)) &&
      (!filter.overBudget || isOverBudget(q)) &&
      (filter.seen === "all" || (filter.seen === "repeat" ? q.repeat === true : q.repeat === false)),
  );
}

/** The topics of the report's questions, in the order they first appear. */
export function reportTopics(questions: ReportQuestion[]): string[] {
  return [...new Set(questions.flatMap((q) => q.topics))];
}

// ---- Summaries ------------------------------------------------------------

/** Questions that earned every point. */
export function fullMarksCount(questions: ReportQuestion[]): number {
  return questions.filter((q) => q.result !== null && q.maxPoints > 0 && q.result.score === q.maxPoints).length;
}

export function overBudgetCount(questions: ReportQuestion[]): number {
  return questions.filter(isOverBudget).length;
}

/**
 * The questions that lost the most points, most first (ties in exam order),
 * leaving out full marks. A question with no result loses all its points
 * only in a submitted attempt; in one still going it has lost nothing yet.
 */
export function pointsLost(questions: ReportQuestion[], submitted: boolean, top = 3): { question: ReportQuestion; lost: number }[] {
  return questions
    .map((question) => ({ question, lost: question.result ? question.maxPoints - question.result.score : submitted ? question.maxPoints : 0 }))
    .filter((x) => x.lost > 0)
    .sort((a, b) => b.lost - a.lost || a.question.number - b.question.number)
    .slice(0, top);
}

const SAMPLE_PREFIX = /^Sample (run )?from the handout:?\s*/i;

/**
 * What a failed sample case was about, for the question row: the line it
 * checks ("the Largest line"), or for a sample with no line in its name,
 * the reason this browser has ("expected: <345> but was: <0>"). null when
 * no sample failed.
 */
export function sampleFailureLabel(q: ReportQuestion): string | null {
  const failed = q.result?.cases.find((c) => c.sample && !c.passed);
  if (!failed) return null;
  const line = failed.name.replace(SAMPLE_PREFIX, "").trim();
  if (line && line !== failed.name) return line;
  return failed.reason?.split("\n")[0].trim() || "the handout's sample";
}
