// The goal nudge (components/GoalNudge.tsx): on Midterm 4's version page,
// and on the exam list for the first of Midterms 1 to 3 without a goal. It
// appears after a second without taking focus, saves through the Progress
// page's action, and "Not now" hides it for 7 days, then for good. Never in
// the workspace, on results pages or during an attempt.
import { expect, test, type Page } from "@playwright/test";
import { signInAsNew } from "./helpers";

const RUN = Date.now().toString(36);
const M4 = "cs180/midterm-4";
const VERSION_PAGE = `/exams/${M4}`;
const key = (user: string, examId: string) => `sivaku:goal-nudge:v1:${user}:${examId}`;

test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 1366, height: 900 } });

const nudge = (page: Page) => page.getByTestId("goal-nudge");

/** Waits long enough that a nudge would have appeared, then checks there is none. */
async function expectNoNudge(page: Page) {
  await page.waitForTimeout(2000);
  await expect(nudge(page)).toHaveCount(0);
}

const stored = (page: Page, user: string, examId: string) =>
  page.evaluate((k) => JSON.parse(window.localStorage.getItem(k) ?? "null"), key(user, examId));

test("with no goal, the version page offers one after a second, without taking focus; Tab reaches it and Escape is Not now", async ({ page }) => {
  await signInAsNew(page, `nudge-shows-${RUN}`);
  await page.goto(VERSION_PAGE);
  await expect(page.getByTestId("versions")).toBeVisible();
  // Not at once: about a second after the page.
  await expect(nudge(page)).toHaveCount(0);
  await expect(nudge(page)).toBeVisible({ timeout: 5000 });
  await expect(nudge(page)).toHaveAttribute("data-exam", M4);
  await expect(nudge(page)).toContainText("Set a goal for Midterm 4? Your readiness meter will track how close you are.");
  for (const label of ["70", "80", "90", "Custom", "Not now"]) await expect(nudge(page).getByRole("button", { name: label, exact: true })).toBeVisible();
  // It did not take focus.
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest("[data-testid=goal-nudge]")))).toBe(false);
  // Desktop: a small card at the bottom left, in the workspace's dark colours.
  const box = (await nudge(page).boundingBox())!;
  expect(box.x).toBeLessThan(40);
  expect(box.width).toBeLessThan(400);
  // Above the one-line site footer (28 px).
  expect(box.y + box.height).toBeGreaterThan(900 - 80);
  expect(box.y + box.height).toBeLessThanOrEqual(900 - 28);
  expect(await nudge(page).evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgb(37, 37, 38)");

  // Keyboard: Tab reaches the buttons.
  let reached = false;
  for (let i = 0; i < 60 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = await page.evaluate(() => document.activeElement?.getAttribute("data-testid") === "goal-nudge-70");
  }
  expect(reached).toBe(true);
  await page.keyboard.press("Escape");
  await expect(nudge(page)).toHaveCount(0);
});

test("Not now hides it for 7 days for that exam; after the second Not now it never comes back", async ({ page }) => {
  const user = await signInAsNew(page, `nudge-snooze-${RUN}`);
  await page.goto(VERSION_PAGE);
  await nudge(page).getByTestId("goal-nudge-not-now").click();
  await expect(nudge(page)).toHaveCount(0);
  const first = await stored(page, user, M4);
  expect(first.count).toBe(1);
  const week = first.until - Date.now();
  expect(week).toBeGreaterThan(7 * 24 * 3600_000 - 60_000);
  expect(week).toBeLessThanOrEqual(7 * 24 * 3600_000);
  await page.reload();
  await expectNoNudge(page);

  // Eight days later (the snooze moved into the past): it is back.
  await page.evaluate(([k]) => {
    const v = JSON.parse(window.localStorage.getItem(k)!);
    window.localStorage.setItem(k, JSON.stringify({ ...v, until: Date.now() - 24 * 3600_000 }));
  }, [key(user, M4)]);
  await page.reload();
  await expect(nudge(page)).toBeVisible({ timeout: 5000 });
  await nudge(page).getByTestId("goal-nudge-not-now").click();
  expect(await stored(page, user, M4)).toEqual({ count: 2, until: null });
  await page.reload();
  await expectNoNudge(page);
});

test("setting a goal from the nudge saves it: 'Goal saved', it fades, Progress shows it, and the nudge is gone for good", async ({ page }) => {
  await signInAsNew(page, `nudge-save-${RUN}`);
  await page.goto(VERSION_PAGE);
  await nudge(page).getByTestId("goal-nudge-80").click();
  await expect(nudge(page).getByTestId("goal-nudge-saved")).toHaveText("Goal saved: 80%");
  await expect(nudge(page).getByTestId("goal-nudge-progress")).toHaveAttribute("href", "/progress");
  // It fades out by itself after a few seconds.
  await expect(nudge(page)).toHaveCount(0, { timeout: 10_000 });
  await page.goto("/progress");
  await expect(page.getByTestId(`progress-card-${M4}`).getByTestId("goal-value")).toHaveText("80", { timeout: 90_000 });
  // With a goal, never again.
  await page.goto(VERSION_PAGE);
  await expectNoNudge(page);
});

test("a custom goal from the nudge, from 50 to 100, and its link to Progress", async ({ page }) => {
  await signInAsNew(page, `nudge-custom-${RUN}`);
  await page.goto(VERSION_PAGE);
  await nudge(page).getByTestId("goal-nudge-custom").click();
  await expect(nudge(page).getByTestId("goal-nudge-save")).toBeDisabled();
  await nudge(page).getByTestId("goal-nudge-custom-input").fill("101");
  await expect(nudge(page).getByTestId("goal-nudge-save")).toBeDisabled();
  await nudge(page).getByTestId("goal-nudge-custom-input").fill("73");
  await nudge(page).getByTestId("goal-nudge-save").click();
  await expect(nudge(page).getByTestId("goal-nudge-saved")).toHaveText("Goal saved: 73%");
  await nudge(page).getByTestId("goal-nudge-progress").click();
  await expect(page).toHaveURL(/\/progress$/);
  await expect(page.getByTestId(`progress-card-${M4}`).getByTestId("goal-value")).toHaveText("73", { timeout: 90_000 });
});

test("with a goal already set on Progress, there is no nudge", async ({ page }) => {
  await signInAsNew(page, `nudge-has-goal-${RUN}`);
  await page.goto("/progress");
  const card = page.getByTestId(`progress-card-${M4}`);
  await card.getByTestId("set-goal").click();
  await card.getByTestId("goal-preset-90").click();
  await expect(card.getByTestId("goal-value")).toHaveText("90");
  await page.goto(VERSION_PAGE);
  await expectNoNudge(page);
});

test("Midterms 1 to 3: the exam list offers a goal for the first without one; never the workspace, a version's workspace or a results page", async ({ page }) => {
  await signInAsNew(page, `nudge-list-${RUN}`);
  await page.goto("/exams");
  await expect(nudge(page)).toBeVisible({ timeout: 5000 });
  await expect(nudge(page)).toHaveAttribute("data-exam", "cs180/midterm-1");
  await expect(nudge(page)).toContainText("Set a goal for Midterm 1?");
  await nudge(page).getByTestId("goal-nudge-not-now").click();
  // Midterm 1 is snoozed: the next one without a goal.
  await page.reload();
  await expect(nudge(page)).toHaveAttribute("data-exam", "cs180/midterm-2", { timeout: 5000 });
  await nudge(page).getByTestId("goal-nudge-70").click();
  await expect(nudge(page).getByTestId("goal-nudge-saved")).toHaveText("Goal saved: 70%");
  await page.reload();
  await expect(nudge(page)).toHaveAttribute("data-exam", "cs180/midterm-3", { timeout: 5000 });

  // Never in a workspace, before or during an attempt, or on a results page.
  for (const path of ["/exams/cs180/midterm-1", `/exams/${M4}/medium-1`, "/exams/cs180/midterm-1/results"]) {
    await page.goto(path);
    await expectNoNudge(page);
  }
  await page.goto("/exams/cs180/midterm-1");
  await page.getByTestId("timer-no").click();
  await expectNoNudge(page);
});

test("on a phone (375 px) it is a full-width card at the bottom; with reduced motion it does not animate", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signInAsNew(page, `nudge-phone-${RUN}`);
  await page.goto(VERSION_PAGE);
  await expect(nudge(page)).toBeVisible({ timeout: 5000 });
  const box = (await nudge(page).boundingBox())!;
  expect(box.x).toBe(0);
  expect(box.width).toBe(375);
  expect(Math.round(box.y + box.height)).toBe(760);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect(await nudge(page).evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
});
