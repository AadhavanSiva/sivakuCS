// Midterm 4's version page (exam specs section 11, as updated: students
// pick a whole-exam version). Each complete version is its own exam, with
// its own URL, attempt, results and My attempts entry; every version feeds
// the one Midterm 4 meter. Midterms 1 to 3 keep their single exam.
import { expect, test, type Page } from "@playwright/test";
import { getExam, getOpenExam, isOpen } from "../lib/content";
import type { Exam } from "../lib/content/types";
import { attemptKey, expectInside, saveSeededAttempt, seedAttempt, signInAsNew } from "./helpers";

const RUN = Date.now().toString(36);
const FAMILY = "cs180/midterm-4";
const medium1 = getExam(`${FAMILY}/medium-1`) as Exam;
const GRADING_TIMEOUT = 4 * 60_000;
const ORDER = ["easy-1", "medium-1", "medium-2", "medium-3", "medium-4", "hard-1", "hard-2"];
/** The versions with all six slots written. */
const COMPLETE = ["easy-1", "medium-1", "medium-2", "medium-3", "hard-1"];
const LABELS = ["Easy", "Medium 1", "Medium 2", "Medium 3", "Medium 4", "Hard 1", "Hard 2"];

test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 1366, height: 900 } });

const card = (page: Page, name: string) => page.getByTestId(`version-${name}`);

test("the version page: seven versions in ladder order, Easy, Medium 1 (the benchmark), Medium 2 and 3 and Hard 1 open, the rest coming soon, difficulty in words", async ({ page }) => {
  await signInAsNew(page, `versions-page-${RUN}`);
  await page.goto("/exams");
  // Midterm 4 is listed once; its versions are not.
  await expect(page.getByTestId(`exam-${FAMILY}`)).toBeVisible();
  await expect(page.locator(`[data-testid^="exam-${FAMILY}/"]`)).toHaveCount(0);
  await page.getByTestId(`exam-${FAMILY}`).click();
  await expect(page).toHaveURL(new RegExp(`/exams/${FAMILY}$`), { timeout: 90_000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Midterm 4");

  const cards = page.getByTestId("versions").locator("li > *");
  await expect(cards).toHaveCount(7);
  expect(await cards.evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")))).toEqual(ORDER.map((n) => `version-${n}`));
  for (const [i, name] of ORDER.entries()) await expect(card(page, name)).toContainText(LABELS[i]);

  // Easy, Medium 1 to 3 and Hard 1 have all six slots: they open; the others are not links.
  const open = card(page, "medium-1");
  await expect(open).toHaveAttribute("data-available", "true");
  await expect(open).toHaveAttribute("href", `/exams/${FAMILY}/medium-1`);
  await expect(open.getByTestId("benchmark")).toHaveText("Benchmark");
  await expect(open).toContainText("6 questions · 100 points · 60 minutes");
  await expect(open.getByTestId("version-status")).toHaveText(/^Not taken/);
  for (const name of ["easy-1", "medium-2", "medium-3", "hard-1"]) {
    await expect(card(page, name)).toHaveAttribute("data-available", "true");
    await expect(card(page, name)).toHaveAttribute("href", `/exams/${FAMILY}/${name}`);
    await expect(card(page, name).getByTestId("benchmark")).toHaveCount(0);
    await expect(card(page, name).getByTestId("version-status")).toHaveText(/^Not taken/);
  }
  await expect(card(page, "easy-1")).toContainText("6 questions · 100 points · 60 minutes");
  for (const name of ORDER.filter((n) => !COMPLETE.includes(n))) {
    await expect(card(page, name)).toHaveAttribute("data-available", "false");
    await expect(card(page, name).getByTestId("version-status")).toHaveText("Coming soon");
    expect(await card(page, name).evaluate((e) => e.tagName)).toBe("DIV");
    await expect(card(page, name).getByTestId("benchmark")).toHaveCount(0);
  }

  // The difficulty is a word on every card, never colour alone.
  const badge = (name: string) => card(page, name).getByTestId("difficulty");
  await expect(badge("easy-1")).toHaveText("Easy");
  await expect(badge("easy-1")).toHaveAttribute("data-difficulty", "easy");
  for (const name of ["medium-1", "medium-2", "medium-3", "medium-4"]) await expect(badge(name)).toHaveText("Medium");
  for (const name of ["hard-1", "hard-2"]) await expect(badge(name)).toHaveText("Hard");

  // A phone: the cards stack inside the screen.
  await page.setViewportSize({ width: 375, height: 800 });
  await expectInside(page.getByTestId("versions"), 375);
});

test("taking Medium 1: its own URL, attempt and results; 'Midterm 4 · Medium 1' in My attempts; on the Midterm 4 meter; best and last on the version page", async ({ page }) => {
  test.setTimeout(GRADING_TIMEOUT + 3 * 60_000);
  const user = await signInAsNew(page, `versions-take-${RUN}`);
  // An earlier attempt at Medium 1 (saved as a page saves one): Q1 to Q3 right, 46 points.
  await seedAttempt(page, user, medium1, { passing: medium1.questions.slice(0, 3).map((q) => q.id), timed: true });
  await saveSeededAttempt(page, medium1.id);
  await expect(page).toHaveURL(new RegExp(`/exams/${FAMILY}/medium-1/results$`));
  await expect(page.getByTestId("results-total")).toHaveText("46 / 100 points");
  // The score report labels each question's difficulty.
  await expect(page.getByTestId("result-q1").getByTestId("question-difficulty")).toHaveText("Medium");
  await expect(page.getByTestId("question-difficulty")).toHaveCount(6);

  await page.goto(`/exams/${FAMILY}`);
  await expect(card(page, "medium-1").getByTestId("version-status")).toHaveText(/^Best 46 \/ 100 · Last 46 \/ 100/);

  // Take it again from the version page: a new attempt, submitted with the starter files.
  await page.goto(`/exams/${FAMILY}/medium-1/results`);
  await page.getByTestId("results-new-attempt").click();
  await page.getByTestId("restart-confirm-yes").click();
  await expect(page).toHaveURL(new RegExp(`/exams/${FAMILY}/medium-1#0$`));
  await page.getByTestId("timer-no").click();
  await page.getByTestId("submit").click();
  await page.getByTestId("submit-confirm-yes").click();
  await page.waitForURL(`**/exams/${FAMILY}/medium-1/results`, { timeout: GRADING_TIMEOUT });
  await expect(page.getByTestId("results-saved")).toBeVisible();
  // Next.js may show the kept-alive results page (the earlier attempt's 46) for a moment: wait for the new one.
  await expect(page.getByTestId("results-total")).not.toHaveText("46 / 100 points");
  const total = (await page.getByTestId("results-total").textContent())!;
  const score = Number(/^(\d+) \/ 100 points$/.exec(total)![1]);
  expect(score).toBeLessThan(46);
  // Its own browser storage, under the version's id.
  expect(await page.evaluate((key) => window.localStorage.getItem(key) !== null, attemptKey(user, medium1.id))).toBe(true);
  expect(await page.evaluate((key) => window.localStorage.getItem(key), attemptKey(user, FAMILY))).toBeNull();

  // My attempts: both, labelled with the version.
  await page.goto("/attempts");
  const attempts = page.getByTestId("attempt");
  await expect(attempts).toHaveCount(2);
  await expect(attempts.first()).toContainText("Midterm 4 · Medium 1");
  await expect(attempts.first().getByTestId("attempt-score")).toHaveText(`${score} / 100`);
  await expect(attempts.nth(1).getByTestId("attempt-score")).toHaveText("46 / 100");

  // Progress: one Midterm 4 card fed by the version, each result labelled with its difficulty.
  await page.goto("/progress");
  const meter = page.getByTestId(`progress-card-${FAMILY}`);
  await expect(meter).toBeVisible({ timeout: 90_000 });
  await expect(page.locator(`[data-testid^="progress-card-${FAMILY}/"]`)).toHaveCount(0);
  await meter.getByTestId("slot-breakdown").locator("summary").click();
  const results = meter.getByTestId("slot-row-1").getByTestId("slot-result");
  await expect(results).toHaveCount(2);
  await expect(results.first().getByTestId("slot-result-difficulty")).toHaveText("Medium ·");
  await expect(meter.getByTestId("slot-breakdown")).toContainText("an easy question × 0.5, a hard one × 0.75");

  // The version page: best 46, last the new score.
  await page.goto(`/exams/${FAMILY}`);
  await expect(card(page, "medium-1").getByTestId("version-status")).toHaveText(new RegExp(`^Best 46 / 100 · Last ${score} / 100`));
});

test("an incomplete version 404s, and in production only complete, released versions open; Midterms 1 to 3 have no version page", async ({ page }) => {
  await signInAsNew(page, `versions-404-${RUN}`);
  for (const path of [`/exams/${FAMILY}/medium-4`, `/exams/${FAMILY}/hard-2`, `/exams/${FAMILY}/medium-4/results`, `/exams/${FAMILY}/results`, "/exams/cs180/midterm-1/medium-1"]) {
    // Next's 404 page. (In production every ladder version is prerendered, so an incomplete one
    // gets status 404; the URL is read behind Suspense, for instant navigation, so a page
    // rendered on request, as here in development, streams it with status 200.)
    await page.goto(path);
    await expect(page.getByText("This page could not be found."), path).toBeVisible();
    await expect(page.getByTestId("timer-no")).toHaveCount(0);
  }
  // Midterm 1 still opens its one exam directly.
  await page.goto("/exams/cs180/midterm-1");
  await expect(page.getByTestId("timer-no")).toBeVisible({ timeout: 90_000 });

  // Only complete versions are exams at all, so an incomplete one opens nowhere.
  expect(getExam(`${FAMILY}/medium-4`)).toBeUndefined();
  expect(getExam(FAMILY)!.versions!.find((v) => v.name === "medium-4")).toMatchObject({ available: false });
  expect(getExam(FAMILY)!.versions!.filter((v) => v.available).map((v) => v.name)).toEqual(COMPLETE);
  // In production: Midterm 4 is released, so it and its complete versions open; a draft version would not.
  expect(isOpen(medium1, true)).toBe(true);
  expect(isOpen(getExam(FAMILY)!, true)).toBe(true);
  expect(isOpen({ ...medium1, meta: { ...medium1.meta, draft: true } }, true)).toBe(false);
  expect(getOpenExam(`${FAMILY}/medium-1`)?.id).toBe(medium1.id);
});
