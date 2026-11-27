// V2 Part A: the score report's arithmetic on its own (no browser): time
// budgets (points × 0.6 minutes), pace, accuracy, the change line, the
// filters, and the figures the workspace completes at Submit.
import { expect, test } from "@playwright/test";
import { completeStats, withSubmitPasses } from "../lib/account-payload";
import { listExams } from "../lib/content";
import type { GradeResult } from "../lib/grading/types";
import {
  accuracyPercent,
  budgetMs,
  formatBudget,
  formatChange,
  formatDuration,
  paceOf,
  paceRatio,
  totalActiveMs,
} from "../lib/report/pace";
import { NO_FILTER, type ReportQuestion, filterQuestions, isMissed, isOverBudget, reportTopics } from "../lib/report/report";

const MIN = 60_000;

test("a question's budget is its points × 0.6 minutes", () => {
  expect(budgetMs(10)).toBe(6 * MIN);
  expect(budgetMs(4)).toBe(2.4 * MIN);
  expect(budgetMs(18)).toBe(10.8 * MIN);
  expect(formatBudget(budgetMs(10))).toBe("6m");
  expect(formatBudget(budgetMs(8))).toBe("4m 48s");
  expect(formatBudget(budgetMs(18))).toBe("10m 48s");
});

test("every 100-point exam's budgets add up to 60 minutes", () => {
  for (const exam of listExams().filter((e) => !e.meta.draft)) {
    const total = exam.questions.reduce((sum, q) => sum + budgetMs(q.meta.points), 0);
    expect(total, exam.id).toBe(60 * MIN);
  }
});

test("pace: within up to the budget, over up to twice it, far over beyond", () => {
  const points = 10; // 6 minutes
  expect(paceOf(null, points)).toBe("unrecorded");
  expect(paceOf(0, points)).toBe("within");
  expect(paceOf(6 * MIN, points)).toBe("within");
  expect(paceOf(6 * MIN + 1, points)).toBe("over");
  expect(paceOf(12 * MIN, points)).toBe("over");
  expect(paceOf(12 * MIN + 1, points)).toBe("far-over");
  expect(paceRatio(9 * MIN, points)).toBeCloseTo(1.5);
  expect(paceRatio(null, points)).toBeNull();
});

test("accuracy is the share of points earned, as a whole percentage", () => {
  expect(accuracyPercent(73, 100)).toBe(73);
  expect(accuracyPercent(8, 31)).toBe(26);
  expect(accuracyPercent(0, 0)).toBeNull();
});

test("the change line and durations read naturally", () => {
  expect(formatChange(6)).toBe("+6 points");
  expect(formatChange(-3)).toBe("−3 points");
  expect(formatChange(1)).toBe("+1 point");
  expect(formatChange(0)).toBe("No change");
  expect(formatDuration(45_900)).toBe("45s");
  expect(formatDuration(4 * MIN + 5_000)).toBe("4m 05s");
  expect(formatDuration(62 * MIN)).toBe("1h 02m");
  expect(totalActiveMs([null, null])).toBeNull();
  expect(totalActiveMs([MIN, null, 2 * MIN])).toBe(3 * MIN);
});

function question(n: number, over: Partial<ReportQuestion>): ReportQuestion {
  return {
    id: `q${n}`,
    number: n,
    title: `Question ${n}`,
    maxPoints: 10,
    topics: [],
    result: null,
    activeMs: null,
    runs: null,
    tests: null,
    firstFullPassMs: null,
    repeat: null,
    variant: "a",
    ...over,
  };
}
const scored = (score: number, maxScore = 10) => ({ score, maxScore, compiled: true, cases: [], passed: 0, total: 0 }) as GradeResult;

test("filters: topic, missed, over budget, new or repeat, combined", () => {
  const qs = [
    question(1, { topics: ["Strings"], result: scored(10), activeMs: 3 * MIN, repeat: false }),
    question(2, { topics: ["Strings", "Loops"], result: scored(4), activeMs: 9 * MIN, repeat: true }),
    question(3, { topics: ["Arrays"], result: null, activeMs: 13 * MIN, repeat: false }),
    question(4, { topics: ["Loops"], result: scored(10), activeMs: null, repeat: null }),
  ];
  const ids = (f: Partial<typeof NO_FILTER>) => filterQuestions(qs, { ...NO_FILTER, ...f }).map((q) => q.number);
  expect(ids({})).toEqual([1, 2, 3, 4]);
  expect(ids({ topic: "Strings" })).toEqual([1, 2]);
  expect(ids({ missed: true })).toEqual([2, 3]);
  expect(ids({ overBudget: true })).toEqual([2, 3]);
  expect(ids({ seen: "new" })).toEqual([1, 3]);
  expect(ids({ seen: "repeat" })).toEqual([2]);
  expect(ids({ topic: "Loops", missed: true, overBudget: true })).toEqual([2]);
  expect(isMissed(qs[3])).toBe(false);
  // No time recorded is never over budget.
  expect(isOverBudget(qs[3])).toBe(false);
  expect(reportTopics(qs)).toEqual(["Strings", "Loops", "Arrays"]);
});

test("at Submit, every question gets figures, and a first full pass is the active time then", () => {
  const stats = completeStats({ q1: { activeMs: 5 * MIN, runs: 2, tests: 1 } }, ["q1", "q2"]);
  expect(stats.q2).toEqual({ activeMs: 0, runs: 0, tests: 0 });
  const passed = withSubmitPasses({ ...stats, q3: { activeMs: MIN, runs: 0, tests: 3, firstFullPassMs: 30_000 } }, {
    q1: scored(10),
    q2: scored(0),
    q3: scored(10),
  });
  expect(passed.q1.firstFullPassMs).toBe(5 * MIN);
  expect(passed.q2.firstFullPassMs).toBeUndefined();
  // An earlier pass stands.
  expect(passed.q3.firstFullPassMs).toBe(30_000);
});
