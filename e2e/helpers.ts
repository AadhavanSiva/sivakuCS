import { expect, type Locator, type Page } from "@playwright/test";
import type { Exam } from "../lib/content/types";
import { type JavaBackend, JavaStoppedError, JavaTimeoutError } from "../lib/java/backend";

/** The signed-in test student the tests start as (e2e/auth.setup.ts). */
export const STUDENT_STATE = "e2e/.auth/student.json";

/** Opens an exam with a fresh attempt and answers the timer question: no timer. */
export async function openExam(page: Page, path: string) {
  await page.goto(path);
  await page.getByTestId("timer-no").click();
}

/**
 * Signs in with the test login (lib/test-login.ts) as a made-up user, from
 * the landing page or wherever a signed-out visitor was sent to it. Ends on
 * the page the visitor was going to (the exam list by default).
 */
export async function signInAs(page: Page, name: string) {
  if (!new URL(page.url(), "http://x").pathname.match(/^\/$/)) await page.goto("/");
  const form = page.getByTestId("test-login");
  await form.getByLabel("Test user name").fill(name);
  await form.getByRole("button", { name: "Test sign-in" }).click();
  await expect(page).not.toHaveURL(/\/(\?.*)?$/);
}

export const JVM_START_TIMEOUT = 4 * 60_000;

/** The grading lab page, once its JVM is ready. */
export async function openLab(page: Page) {
  await page.goto("/lab/grade");
  await expect(page.getByTestId("status")).toHaveAttribute("data-status", "ready", { timeout: JVM_START_TIMEOUT });
}

/** The page's JVM as a JavaBackend, for gradeQuestion and direct sandbox calls. */
export async function inBrowser(page: Page): Promise<JavaBackend> {
  await openLab(page);
  const paths = await page.evaluate(() => window.sivakuJava!.paths);
  return {
    paths,
    // Errors keep their kind across page.evaluate, as the grader tells a time-out from a failure.
    call: async (method, args, options) => {
      const outcome = await page.evaluate(
        ([m, a, t]) =>
          window.sivakuJava!.call(m, a, { timeoutMs: t }).then(
            (value) => ({ value }),
            (e: Error) => ({ error: { name: e.name, message: e.message, ...("timeoutMs" in e ? { timeoutMs: e.timeoutMs as number } : {}) } }),
          ),
        [method, args, options?.timeoutMs] as const,
      );
      if (!("error" in outcome)) return outcome.value;
      const { name, message, timeoutMs } = outcome.error;
      if (name === "JavaTimeoutError") throw new JavaTimeoutError(timeoutMs ?? 0);
      if (name === "JavaStoppedError") throw new JavaStoppedError();
      throw new Error(message);
    },
    retry: () => void page.evaluate(() => window.sivakuJava!.retry()),
  };
}

// ---- Seeded attempts ----------------------------------------------------------
// An attempt seeded the way a page saves one: a submission kept in the
// browser, sent to the account with the results page's "Try again". With no
// time figures that is exactly what a page from before V2 sent; with them,
// it gives known times. No Java runs, so these are quick.

/** Signs in as a new made-up user and returns their user id. */
export async function signInAsNew(page: Page, name: string): Promise<string> {
  await page.goto("/");
  await signInAs(page, name);
  const session = await page.evaluate(() => fetch("/api/auth/session").then((r) => r.json()));
  return session.user.id;
}

/** The browser's storage key for a user's attempt at an exam (lib/attempt-storage.ts). */
export const attemptKey = (user: string, examId: string) => `sivaku:attempt:v2:${user}:${examId}`;

export type Seed = {
  /** Question ids whose cases all pass; the rest all fail. */
  passing?: string[];
  /** Time figures per question id; leave out for an attempt from before V2. */
  stats?: Record<string, { activeMs: number; runs: number; tests: number; firstFullPassMs?: number }>;
  /** Question ids with no result at all (never graded). */
  ungraded?: string[];
  /** How long ago the attempt started; default 50 minutes. */
  startedAgo?: number;
  timed?: boolean;
};

/** A submitted attempt kept in this browser that has not reached the account yet. */
export async function seedAttempt(page: Page, user: string, exam: Exam, seed: Seed = {}): Promise<string> {
  const id = crypto.randomUUID();
  const now = Date.now();
  const startedAt = now - (seed.startedAgo ?? 50 * 60_000);
  const graded = exam.questions.filter((q) => !seed.ungraded?.includes(q.id));
  const results = Object.fromEntries(
    graded.map((q) => {
      const passed = Boolean(seed.passing?.includes(q.id));
      const cases = q.tests.cases.map((c) => ({ name: c.name, points: c.points, passed, sample: Boolean(c.sample) }));
      const score = passed ? q.meta.points : 0;
      return [q.id, { compiled: true, cases, passed: passed ? cases.length : 0, total: cases.length, score, maxScore: q.meta.points }];
    }),
  );
  const score = Object.values(results).reduce((sum, r) => sum + r.score, 0);
  const maxScore = exam.questions.reduce((sum, q) => sum + q.meta.points, 0);
  const files = Object.fromEntries(exam.questions.map((q) => [q.id, Object.fromEntries(q.meta.editable.map((n) => [n, "// old"]))]));
  const attempt = {
    id,
    timer: seed.timed ? { timed: true, startedAt, deadline: startedAt + exam.meta.minutes * 60_000 } : { timed: false, startedAt },
    files,
    checkpoints: {},
    slide: 0,
    ...(seed.stats ? { stats: seed.stats } : {}),
    submission: { at: now - 60_000, automatic: false, files, results, score, maxScore, saved: false },
  };
  await page.evaluate(([key, value]) => window.localStorage.setItem(key, value), [attemptKey(user, exam.id), JSON.stringify(attempt)] as const);
  return id;
}

/** Sends the seeded attempt to the account through the results page's "Try again", as a page does after a failed save. */
export async function saveSeededAttempt(page: Page, examId: string) {
  await page.goto(`/exams/${examId}/results`);
  await expect(page.getByTestId("results-unsaved")).toBeVisible();
  await page.getByTestId("results-unsaved").getByRole("button", { name: "Try again" }).click();
  await expect(page.getByTestId("results-saved")).toBeVisible();
}

/** Nothing inside the element reaches past the right edge of the screen. */
export async function expectInside(root: Locator, width: number) {
  const widest = await root.evaluate((el) => Math.max(...[el, ...el.querySelectorAll("*")].map((e) => e.getBoundingClientRect().right)));
  expect(widest).toBeLessThanOrEqual(width);
}
