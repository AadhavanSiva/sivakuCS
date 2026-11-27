// V2 Part A: the score report, on the results page after Submit and on My
// attempts. Most attempts here are seeded the way a page saves one: a
// submission kept in the browser, sent to the account with the results
// page's "Try again". Without time figures that is exactly what a page from
// before V2 sent; with them, it gives a report with known times.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { getExam } from "../lib/content";
import type { Exam } from "../lib/content/types";
import { JVM_START_TIMEOUT, signInAs } from "./helpers";

const EXAM_ID = "cs180/samples";
const EXAM = `/exams/${EXAM_ID}`;
const exam = getExam(EXAM_ID) as Exam;
const [Q1, Q2, Q3, Q4] = exam.questions;
const TICKET_SOLUTION = readFileSync("content/cs180/samples/01-ticket-price/solution/Main.java", "utf8");
const GRADING_TIMEOUT = 4 * 60_000;
const RUN = Date.now().toString(36);
const MIN = 60_000;

// Each test signs in as its own new student, so earlier attempts are only the ones it makes.
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 1366, height: 900 } });

async function signInFresh(page: Page, name: string): Promise<string> {
  await page.goto("/");
  await signInAs(page, `${name}-${RUN}`);
  const session = await page.evaluate(() => fetch("/api/auth/session").then((r) => r.json()));
  return session.user.id;
}

const storageKey = (user: string) => `sivaku:attempt:v2:${user}:${EXAM_ID}`;

type Seed = {
  /** Question ids whose cases all pass; the rest all fail. */
  passing?: string[];
  /** Time figures per question id; leave out for an attempt from before V2. */
  stats?: Record<string, { activeMs: number; runs: number; tests: number; firstFullPassMs?: number }>;
  /** Question ids with no result at all (never graded). */
  ungraded?: string[];
  startedAgo?: number;
};

/** A submitted attempt kept in this browser that has not reached the account yet. */
async function seedSubmission(page: Page, user: string, seed: Seed = {}): Promise<string> {
  const id = crypto.randomUUID();
  const now = Date.now();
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
  const files = Object.fromEntries(exam.questions.map((q) => [q.id, Object.fromEntries(q.meta.editable.map((n) => [n, "// old"]))]));
  const attempt = {
    id,
    timer: { timed: false, startedAt: now - (seed.startedAgo ?? 50 * MIN) },
    files,
    checkpoints: {},
    slide: 0,
    ...(seed.stats ? { stats: seed.stats } : {}),
    submission: { at: now - MIN, automatic: false, files, results, score, maxScore: 31, saved: false },
  };
  await page.evaluate(([key, value]) => window.localStorage.setItem(key, value), [storageKey(user), JSON.stringify(attempt)] as const);
  return id;
}

/** Sends the seeded attempt to the account through the results page's "Try again", as a page does after a failed save. */
async function saveSeeded(page: Page) {
  await page.goto(`${EXAM}/results`);
  await expect(page.getByTestId("results-unsaved")).toBeVisible();
  await page.getByTestId("results-unsaved").getByRole("button", { name: "Try again" }).click();
  await expect(page.getByTestId("results-saved")).toBeVisible();
}

/** Nothing inside the report reaches past the right edge of the screen. */
async function expectNoOverflow(page: Page, width: number) {
  const widest = await page.getByTestId("score-report").evaluate((root) =>
    Math.max(...[root, ...root.querySelectorAll("*")].map((el) => el.getBoundingClientRect().right)),
  );
  expect(widest).toBeLessThanOrEqual(width);
}

test("an attempt from before time was tracked shows its scores, time not recorded, and no change line", async ({ page }) => {
  const user = await signInFresh(page, "report-old");
  const id = await seedSubmission(page, user);

  await saveSeeded(page);
  await expect(page.getByTestId("results-total")).toHaveText("0 / 31 points");
  await expect(page.getByTestId("time-not-recorded")).toBeVisible();
  await expect(page.getByTestId("report-active-time")).toHaveText("Not recorded");
  // A first attempt at the exam has nothing to compare with: no change line at all, not "+0".
  await expect(page.getByTestId("report-change")).toHaveCount(0);
  await expect(page.getByTestId("report-accuracy")).toHaveText("0%");
  await expect(page.getByTestId("filter-over-budget")).toBeDisabled();

  await page.goto(`/attempts/${id}`);
  const report = page.getByTestId("score-report").filter({ has: page.getByTestId("attempt-total") });
  await expect(report.getByTestId("attempt-total")).toHaveText("0 / 31 points");
  await expect(report.getByTestId("time-not-recorded")).toBeVisible();
  await expect(report.getByTestId("report-change")).toHaveCount(0);
  const q1 = report.getByTestId("attempt-q1");
  await expect(q1.getByTestId("question-points")).toHaveText("0 / 6");
  await expect(q1.getByTestId("question-time")).toHaveText("time not recorded");
  await expect(q1.getByTestId("question-seen")).toHaveText("New");
  await expect(q1.getByTestId("question-failed")).toContainText(`${Q1.tests.cases.length} failed`);
  await expect(q1.getByTestId("question-topic")).toHaveText(Q1.meta.topics!);
  // Opening a row shows its test cases and code, as before.
  await q1.getByRole("button", { name: /Q1: Ticket price/ }).click();
  await expect(q1.getByTestId("testcases-header")).toContainText("0 points");
  await expect(q1.getByTestId("code-file")).toHaveText("// old");
});

test("an attempt with nothing tested: 0 points, no time recorded on any question, and no bars", async ({ page }) => {
  const user = await signInFresh(page, "report-empty");
  const zero = { activeMs: 0, runs: 0, tests: 0 };
  await seedSubmission(page, user, { stats: Object.fromEntries(exam.questions.map((q) => [q.id, zero])) });
  await saveSeeded(page);

  await expect(page.getByTestId("results-total")).toHaveText("0 / 31 points");
  await expect(page.getByTestId("report-active-time")).toHaveText("None");
  await expect(page.getByTestId("no-time-spent")).toBeVisible();
  await expect(page.getByTestId("pace-bar")).toHaveCount(0);
  await expect(page.getByTestId("time-not-recorded")).toHaveCount(0);
  for (let n = 1; n <= exam.questions.length; n++) {
    await expect(page.getByTestId(`result-q${n}`).getByTestId("question-time")).toHaveText("No time recorded");
    await expect(page.getByTestId(`result-q${n}`).getByTestId("question-points")).toHaveText(`0 / ${exam.questions[n - 1].meta.points}`);
  }
  await expect(page.getByTestId("score-report")).not.toContainText("NaN");
});

test("a question with time but no result shows its time, and its points as a dash", async ({ page }) => {
  const user = await signInFresh(page, "report-untested");
  // Seen only before a submission reaches the account: the browser's report. (The account
  // gets a question's time with its result, from Test or Submit, which grades every question.)
  await seedSubmission(page, user, {
    stats: { [Q2.id]: { activeMs: 3 * MIN + 20_000, runs: 4, tests: 0 } },
    ungraded: [Q2.id],
  });
  await page.goto(`${EXAM}/results`);
  await expect(page.getByTestId("results-unsaved")).toBeVisible();
  const q2 = page.getByTestId("result-q2");
  await expect(q2.getByTestId("question-points")).toHaveText("—");
  await expect(q2.getByTestId("question-time")).toHaveText("3m 20s / 4m 12s");
  await expect(page.getByTestId("pace-q2").getByTestId("pace-bar")).toHaveCount(1);
  await expect(q2.getByTestId("question-failed")).toHaveCount(0);
  await expect(page.getByTestId("score-report")).not.toContainText("NaN");
  await expect(page.getByTestId("score-report")).not.toContainText("0 / 0");
});

test("pace and filters: within, over and far over budget; topic, missed, new and repeat; and a phone screen", async ({ page }) => {
  const user = await signInFresh(page, "report-pace");
  await seedSubmission(page, user);
  await saveSeeded(page);
  // Within the attempt's 50 minutes: Q1 within its 3m 36s, Q3 over it, Q4 far over its 7m 12s.
  await seedSubmission(page, user, {
    passing: [Q1.id],
    stats: {
      [Q1.id]: { activeMs: 2 * MIN, runs: 1, tests: 1, firstFullPassMs: 90_000 },
      [Q2.id]: { activeMs: 0, runs: 0, tests: 0 },
      [Q3.id]: { activeMs: 5 * MIN, runs: 2, tests: 1 },
      [Q4.id]: { activeMs: 20 * MIN, runs: 9, tests: 4 },
    },
  });
  await saveSeeded(page);

  await expect(page.getByTestId("results-total")).toHaveText("6 / 31 points");
  await expect(page.getByTestId("report-change")).toHaveText("+6 points");
  await expect(page.getByTestId("report-active-time")).toHaveText("27m 00s");
  await expect(page.getByTestId("pace-q1")).toHaveAttribute("data-pace", "within");
  await expect(page.getByTestId("pace-q3")).toHaveAttribute("data-pace", "over");
  await expect(page.getByTestId("pace-q4")).toHaveAttribute("data-pace", "far-over");
  await expect(page.getByTestId("pace-q4").getByTestId("pace-status")).toHaveText(/2\.8× budget/);
  await expect(page.getByTestId("pace-q2").getByTestId("pace-bar")).toHaveCount(0);
  await expect(page.getByTestId("result-q4").getByTestId("question-time")).toContainText("over 2× budget");

  const rows = page.locator('[data-testid^="result-q"]');
  await page.getByTestId("filter-over-budget").click();
  await expect(rows).toHaveCount(2);
  await expect(page.getByTestId("filter-count")).toHaveText("2 of 4 questions");
  await page.getByTestId("filter-over-budget").click();
  await page.getByTestId("filter-missed").click();
  await expect(rows).toHaveCount(3);
  await expect(page.getByTestId("result-q1")).toHaveCount(0);
  await page.getByTestId("filter-missed").click();
  await page.getByTestId("filter-topic").filter({ hasText: "File I/O" }).click();
  await expect(rows).toHaveCount(1);
  await expect(page.getByTestId("result-q2")).toBeVisible();
  await page.getByTestId("filter-topic").filter({ hasText: "File I/O" }).click();
  // Every question was in the earlier submitted attempt.
  await page.getByTestId("filter-seen-new").click();
  await expect(rows).toHaveCount(0);
  await page.getByTestId("filter-seen-repeat").click();
  await expect(rows).toHaveCount(4);
  await page.getByTestId("filter-seen-all").click();

  // A phone: the bars, their figures and the filters stay inside the screen.
  await page.setViewportSize({ width: 375, height: 812 });
  await expectNoOverflow(page, 375);
  const bar = await page.getByTestId("pace-q4").getByTestId("pace-bar").boundingBox();
  expect(bar!.width).toBeGreaterThan(200);
  await page.getByTestId("result-q3").getByRole("button", { name: /Q3: Playlist/ }).click();
  await expectNoOverflow(page, 375);
});

test("after a real Submit: the change, active time from the editor, and the same report in My attempts", async ({ page }) => {
  test.setTimeout(JVM_START_TIMEOUT + 2 * GRADING_TIMEOUT);
  const user = await signInFresh(page, "report-real");
  await seedSubmission(page, user);
  await saveSeeded(page);

  // A new attempt: real time on Q1, in the editor.
  await page.getByTestId("results-new-attempt").click();
  await page.getByTestId("restart-confirm-yes").click();
  await page.getByTestId("timer-no").click();
  await page.getByTestId("rail-1").click();
  await page.waitForFunction(
    (p) => (window as unknown as { sivakuMonaco?: { editor: { getModels(): { uri: { path: string } }[] } } }).sivakuMonaco?.editor.getModels().some((m) => m.uri.path.endsWith(p)),
    `${Q1.id}/Main.java`,
  );
  await page.evaluate(
    ([p, text]) => {
      const monaco = (window as unknown as { sivakuMonaco: { editor: { getModels(): { uri: { path: string }; setValue(v: string): void }[] } } }).sivakuMonaco;
      monaco.editor.getModels().find((m) => m.uri.path.endsWith(p))!.setValue(text);
    },
    [`${Q1.id}/Main.java`, TICKET_SOLUTION] as const,
  );
  await page.locator(".monaco-editor").first().click();
  await page.keyboard.press("End");
  await page.waitForTimeout(3_000);
  await page.keyboard.press("End");
  await expect(page.getByTestId("starting-java")).toHaveCount(0, { timeout: JVM_START_TIMEOUT });
  await page.getByTestId("test").click();
  await expect(page.getByTestId("checkpoint-status")).toContainText("Saved to your account", { timeout: GRADING_TIMEOUT });
  const stats = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key)!).stats, storageKey(user));
  expect(stats[Q1.id].activeMs).toBeGreaterThanOrEqual(2_000);
  expect(stats[Q1.id].tests).toBe(1);
  expect(stats[Q1.id].firstFullPassMs).toBeGreaterThan(0);

  await page.getByTestId("submit").click();
  await page.getByTestId("submit-confirm-yes").click();
  await page.waitForURL(`**${EXAM}/results`, { timeout: GRADING_TIMEOUT });

  await expect(page.getByTestId("results-total")).toHaveText("8 / 31 points");
  await expect(page.getByTestId("report-change")).toHaveText("+8 points");
  await expect(page.getByTestId("report-accuracy")).toHaveText("26%");
  await expect(page.getByTestId("report-mode")).toHaveText("Untimed");
  await expect(page.getByTestId("pace-q1")).toHaveAttribute("data-pace", "within");
  await expect(page.getByTestId("result-q1").getByTestId("question-time")).toHaveText(/^(\d+s|1m \d\ds) \/ 3m 36s$/);
  // Questions never worked on: no time, no bar.
  await expect(page.getByTestId("result-q2").getByTestId("question-time")).toHaveText("No time recorded");
  // This browser's results keep a failed sample's reason.
  await page.getByTestId("result-q3").getByRole("button", { name: /Q3: Playlist/ }).click();
  await page.getByTestId("result-q3").locator('[data-name="Sample from the handout"]').getByTestId("testcase-toggle").click();
  await expect(page.getByTestId("result-q3").getByTestId("sample-reason")).toBeVisible();

  // My attempts: the same report, from the account. (Next.js keeps the results page
  // alive, hidden, so look only inside this page's report.)
  await page.getByRole("link", { name: "My attempts" }).click();
  await page.getByTestId("attempt").first().click();
  const report = page.getByTestId("score-report").filter({ has: page.getByTestId("attempt-total") });
  await expect(report.getByTestId("attempt-total")).toHaveText("8 / 31 points");
  await expect(report.getByTestId("report-change")).toHaveText("+8 points");
  await expect(report.getByTestId("attempt-q1").getByTestId("question-seen")).toHaveText("Repeat");
  await report.getByTestId("review-code").click();
  await expect(report.getByTestId("attempt-q1").getByTestId("code-file")).toHaveText(TICKET_SOLUTION);
  await expect(report.getByTestId("attempt-q1").getByTestId("question-presses")).toContainText("every test passed after");
});
