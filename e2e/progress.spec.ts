// V2 Part F: the Progress page (readiness meter and goals). Attempts are
// seeded at Midterm 1 (helpers.ts: a submission saved with "Try again"), so
// the numbers are known and no Java runs. The calculation itself is
// e2e/readiness.spec.ts.
import { expect, test, type Page } from "@playwright/test";
import { getExam } from "../lib/content";
import type { Exam } from "../lib/content/types";
import { expectInside, saveSeededAttempt, seedAttempt, signInAsNew } from "./helpers";

const mt1 = getExam("cs180/midterm-1") as Exam;
const RUN = Date.now().toString(36);
const CARD = `progress-card-${mt1.id}`;
/** Passing these questions scores their points. */
const first = (n: number) => mt1.questions.slice(0, n).map((q) => q.id);
const pointsOf = (ids: string[]) => mt1.questions.filter((q) => ids.includes(q.id)).reduce((s, q) => s + q.meta.points, 0);
const FIRST = first(8); // 70 points
const SECOND = first(9); // 84 points

test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 1366, height: 900 } });

async function submitSeeded(page: Page, user: string, passing: string[], timed = true) {
  await seedAttempt(page, user, mt1, { passing, timed });
  await saveSeededAttempt(page, mt1.id);
}

const card = (page: Page) => page.getByTestId(CARD);

test("no data: 50, every slot 'no data yet', an early estimate, and how many attempts would firm it up", async ({ page }) => {
  await signInAsNew(page, `progress-empty-${RUN}`);
  await page.getByTestId("nav-progress").click();
  // The first visit compiles the page on the test server.
  await expect(page).toHaveURL(/\/progress$/, { timeout: 90_000 });
  await expect(card(page).getByTestId("meter-value")).toHaveText("50");
  await expect(card(page).getByTestId("meter-range")).toHaveText("35–65");
  await expect(card(page).getByTestId("early-estimate")).toBeVisible();
  // A first attempt adds 1.0 to the weight, every later one 0.5 (one version of each question): 2 to reach 1.5.
  await expect(card(page).getByTestId("early-note")).toContainText("About 2 more timed attempts");
  await expect(card(page).getByTestId("early-note")).not.toContainText(/fresh/i);
  await expect(card(page).getByTestId("set-goal")).toBeVisible();
  await card(page).getByTestId("slot-breakdown").locator("summary").click();
  await expect(card(page).getByTestId("slot-row-1").getByTestId("slot-estimate")).toHaveText("no data yet");
  await expect(card(page).getByTestId("slot-row-10").getByTestId("slot-estimate")).toHaveText("no data yet");
  await expect(page.getByTestId(`progress-card-cs180/midterm-3`).getByTestId("meter-value")).toHaveText("50");
});

test("one timed attempt: the meter is its score, still early, with one more attempt to firm it up", async ({ page }) => {
  const user = await signInAsNew(page, `progress-one-${RUN}`);
  await submitSeeded(page, user, FIRST);
  await page.goto("/progress");
  await expect(card(page).getByTestId("meter-value")).toHaveText(String(pointsOf(FIRST)));
  // 70 ± 7.5 (h = 15 / (1 + 1)), rounded.
  await expect(card(page).getByTestId("meter-range")).toHaveText("63–78");
  await expect(card(page).getByTestId("early-note")).toContainText("About 1 more timed attempt at this exam");
  await expect(card(page).getByTestId("early-note")).toContainText("counts half");
  await card(page).getByTestId("slot-breakdown").locator("summary").click();
  await expect(card(page).getByTestId("slot-row-1").getByTestId("slot-estimate")).toHaveText("Estimate 100%");
  await expect(card(page).getByTestId("slot-row-10").getByTestId("slot-estimate")).toHaveText("Estimate 0%");
  await expect(card(page).getByTestId("slot-row-1").getByTestId("slot-result")).toHaveText("100% · timed · first try · today · weight 1.00");
});

test("after Submit, the report shows the meter's change and links to Progress", async ({ page }) => {
  const user = await signInAsNew(page, `progress-change-${RUN}`);
  await submitSeeded(page, user, FIRST);
  // The first attempt: from no data (50) to its score.
  await expect(page.getByTestId("readiness-values")).toHaveText(`50 → ${pointsOf(FIRST)}`);
  await submitSeeded(page, user, SECOND);
  // A repeat counts half: (70 × 1 + 84 × 0.5) / 1.5 ≈ 74.7.
  const after = Math.round((pointsOf(FIRST) + pointsOf(SECOND) * 0.5) / 1.5);
  await expect(page.getByTestId("readiness-values")).toHaveText(`${pointsOf(FIRST)} → ${after}`);
  await expect(page.getByTestId("readiness-delta")).toHaveText(`+${after - pointsOf(FIRST)}`);
  await page.getByTestId("readiness-link").click();
  await expect(page).toHaveURL(/\/progress$/);
  await expect(card(page).getByTestId("meter-value")).toHaveText(String(after));
});

test("setting a goal, and changing it", async ({ page }) => {
  const user = await signInAsNew(page, `progress-goal-${RUN}`);
  await submitSeeded(page, user, FIRST);
  await page.goto("/progress");
  await card(page).getByTestId("set-goal").click();
  await card(page).getByTestId("goal-preset-80").click();
  await expect(card(page).getByTestId("goal-value")).toHaveText("80");
  await expect(card(page).getByTestId("meter-goal")).toBeVisible();
  await expect(card(page)).toHaveAttribute("data-goal-state", "gap");
  await expect(card(page).getByTestId("goal-gap")).toHaveText(`${80 - pointsOf(FIRST)} points`);
  // The fastest gain: Q10 (16 points, none earned).
  await expect(card(page).getByTestId("progress-message")).toContainText(`The fastest gain: Q10 ${mt1.questions[9].meta.title} (Loops, Conditionals), worth up to 16 points.`);

  // A custom value, kept after a reload.
  await card(page).getByTestId("edit-goal").click();
  await card(page).getByTestId("goal-custom").fill("73");
  await card(page).getByTestId("goal-save").click();
  await expect(card(page).getByTestId("goal-value")).toHaveText("73");
  await expect(card(page)).toHaveAttribute("data-goal-state", "close");
  await expect(card(page).getByTestId("progress-message")).toContainText("Close: you're about 3 points from your goal.");
  await page.reload();
  await expect(card(page).getByTestId("goal-value")).toHaveText("73");
  // Outside 50 to 100: cannot be saved.
  await card(page).getByTestId("edit-goal").click();
  for (const bad of ["49", "101"]) {
    await card(page).getByTestId("goal-custom").fill(bad);
    await expect(card(page).getByTestId("goal-save")).toBeDisabled();
  }
  await card(page).getByTestId("goal-custom").fill("50");
  await expect(card(page).getByTestId("goal-save")).toBeEnabled();
});

test("a goal reached is celebrated exactly once", async ({ page }) => {
  const user = await signInAsNew(page, `progress-reached-${RUN}`);
  await submitSeeded(page, user, FIRST);
  await page.goto("/progress");
  // At the goal after one attempt: still an early estimate, so not reached, and no celebration.
  await card(page).getByTestId("set-goal").click();
  await card(page).getByTestId("goal-preset-70").click();
  await expect(card(page)).toHaveAttribute("data-goal-state", "early");
  await expect(card(page).getByTestId("goal-reached")).toHaveCount(0);
  await page.waitForTimeout(1_000);
  await expect(card(page).getByTestId("confetti")).toHaveCount(0);

  // A second attempt (a repeat): avgW 1.5, expected 75. On the next visit the goal is reached, and celebrated.
  await submitSeeded(page, user, SECOND);
  await page.goto("/progress");
  await expect(card(page)).toHaveAttribute("data-goal-state", "reached");
  await expect(card(page).getByTestId("goal-reached")).toBeVisible();
  await expect(card(page).getByTestId("confetti")).toBeAttached();
  await expect(card(page).getByTestId("confetti")).toHaveCount(0, { timeout: 5_000 });

  // Again later: the badge stays, the burst does not come back.
  await page.reload();
  await expect(card(page).getByTestId("goal-reached")).toBeVisible();
  await page.waitForTimeout(1_500);
  await expect(card(page).getByTestId("confetti")).toHaveCount(0);

  // A new goal, also reached, is a new celebration.
  await card(page).getByTestId("edit-goal").click();
  await card(page).getByTestId("goal-custom").fill("74");
  await card(page).getByTestId("goal-save").click();
  await expect(card(page).getByTestId("confetti")).toBeAttached();
});

test("reduced motion: the values at once, no burst", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  await signInAsNew(page, `progress-still-${RUN}`);
  await page.goto("/progress");
  await expect(card(page).getByTestId("meter-value")).toHaveText("50");
  // The fill does not sweep, and confetti pieces are never drawn.
  const fill = card(page).getByTestId("meter").locator("path").nth(2);
  expect(await fill.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
  const confetti = await page.evaluate(() => {
    const piece = document.body.appendChild(Object.assign(document.createElement("span"), { className: "confetti-piece" }));
    const display = getComputedStyle(piece).display;
    piece.remove();
    return display;
  });
  expect(confetti).toBe("none");
  await ctx.close();
});

test("a phone: the cards, meter and breakdown fit 375px", async ({ page }) => {
  const user = await signInAsNew(page, `progress-phone-${RUN}`);
  await submitSeeded(page, user, FIRST);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/progress");
  await card(page).getByTestId("set-goal").click();
  await card(page).getByTestId("goal-preset-80").click();
  await card(page).getByTestId("slot-breakdown").locator("summary").click();
  await expect(card(page).getByTestId("meter-value")).toHaveText(String(pointsOf(FIRST)));
  await expectInside(page.locator("main"), 375);
  const meter = await card(page).getByTestId("meter").boundingBox();
  expect(meter!.width).toBeGreaterThan(250);
});
