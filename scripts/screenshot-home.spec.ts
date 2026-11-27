// The home page's picture of the exam workspace: Midterm 1, Q9 with its
// model solution in the editor, just after Test has graded it. Run with
// `npm run screenshot:home` (playwright.screenshot.config.ts); it signs in
// with the test login, so it needs no Google account and shows none.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { JVM_START_TIMEOUT, openExam, signInAs } from "../e2e/helpers";

const QUESTION = "cs180/midterm-1/slot-09/variant-a";
const SOLUTION = readFileSync(`content/${QUESTION}/solution/Main.java`, "utf8");
const OUT = "public/home/workspace.webp";
/** A made-up account name that must not appear anywhere in the picture. */
const USER = "screenshot-user";

test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2, colorScheme: "dark" });
test.setTimeout(JVM_START_TIMEOUT + 3 * 60_000);

test("capture the exam workspace for the home page", async ({ page }) => {
  await page.goto("/");
  await signInAs(page, USER);
  await page.evaluate(() => window.localStorage.clear());

  await openExam(page, "/exams/cs180/midterm-1#9");
  await expect(page.getByTestId("slide-title")).toHaveText(/^Q9:/);

  // Type the model solution in, through the editor's own model.
  await page.waitForFunction(
    (p) => (window as unknown as { sivakuMonaco?: { editor: { getModels(): { uri: { path: string } }[] } } }).sivakuMonaco?.editor.getModels().some((m) => m.uri.path.endsWith(p)),
    `${QUESTION}/Main.java`,
  );
  await page.evaluate(
    ([p, text]) => {
      const monaco = (window as unknown as { sivakuMonaco: { editor: { getModels(): { uri: { path: string }; setValue(v: string): void }[] } } }).sivakuMonaco;
      monaco.editor.getModels().find((m) => m.uri.path.endsWith(p))!.setValue(text);
    },
    [`${QUESTION}/Main.java`, SOLUTION] as const,
  );
  await expect(page.getByTestId("save-status")).toHaveText("All changes saved");

  await expect(page.getByTestId("starting-java")).toHaveCount(0, { timeout: JVM_START_TIMEOUT });
  await page.getByTestId("test").click();
  await expect(page.getByTestId("section-feedback").getByTestId("testcases-header")).toContainText("passed", { timeout: 120_000 });

  // Nothing that names the account: no name, no email.
  const text = await page.locator("body").innerText();
  expect(text).not.toContain(USER);
  expect(text).not.toMatch(/@[a-z0-9-]+\.[a-z]/i);

  // Next's dev-mode badge is not part of the site.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  // Leave the caret and hover out of the picture.
  await page.mouse.move(0, 0);
  await page.locator("body").evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  // The workspace only: the site footer under it is already on the home page.
  const footer = await page.locator("body > footer").boundingBox();
  const viewport = page.viewportSize()!;
  const clip = { x: 0, y: 0, width: viewport.width, height: footer ? footer.y : viewport.height };
  const png = await page.screenshot({ animations: "disabled", caret: "hide", clip });
  await sharp(png).webp({ quality: 82, effort: 6 }).toFile(OUT);
});
