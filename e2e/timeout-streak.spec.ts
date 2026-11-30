// Grading stops after 3 time-outs in a row (MAX_TIMEOUTS_IN_A_ROW): each
// time-out costs the time limit plus a Java restart, so a loop that never
// ends in any case would keep the student waiting minutes for a 0. The
// remaining cases are "Not run" (0 points, the reason shown even on hidden
// cases), and the note above the results says so. A case that runs to the
// end in between starts the count again.
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { CONTENT_ROOT, loadQuestion, loadSolution } from "../lib/content/load";
import { gradeQuestion, MAX_TIMEOUTS_IN_A_ROW } from "../lib/grading/grade";
import type { GradeResult } from "../lib/grading/types";
import { type JavaBackend, JavaTimeoutError } from "../lib/java/backend";
import { LocalJava } from "../scripts/lib/local-java";
import { openExam } from "./helpers";

const STOPPED = "Not run: stopped after 3 time-outs in a row.";
const failed = (r: GradeResult) => r.cases.filter((c) => !c.passed).map((c) => c.name);
const notRun = (r: GradeResult) => r.cases.filter((c) => c.notRun).map((c) => c.name);

/** The JDK, except that the named harness calls time out at once. */
function timingOut(java: JavaBackend, calls: string[]): JavaBackend {
  return {
    paths: java.paths,
    async call(method, args, options) {
      if (method === "callHarnessWith" && calls.includes(args[2])) throw new JavaTimeoutError(options?.timeoutMs ?? 0);
      return java.call(method, args, options);
    },
  };
}

test("3 time-outs in a row stop the question; one that ends in between starts the count again", async () => {
  expect(MAX_TIMEOUTS_IN_A_ROW).toBe(3);
  // Midterm 2's Dimmer: the sample, then Cases 1 to 9 (1 point each), one harness call each.
  const dir = join(CONTENT_ROOT, "cs180", "midterm-2", "slot-03", "variant-a");
  const question = loadQuestion(dir);
  const solution = loadSolution(dir);
  const call = (name: string) => question.tests.cases.find((c) => c.name === name)!.call!;
  const local = new LocalJava();
  try {
    // Cases 2, 3 and 4 in a row: 5 to 9 are not run.
    const stopped = await gradeQuestion(timingOut(local, ["Case 2", "Case 3", "Case 4"].map(call)), question, solution);
    expect(failed(stopped)).toEqual(["Case 2", "Case 3", "Case 4", "Case 5", "Case 6", "Case 7", "Case 8", "Case 9"]);
    expect(notRun(stopped)).toEqual(["Case 5", "Case 6", "Case 7", "Case 8", "Case 9"]);
    expect(stopped.score).toBe(1);
    expect(stopped.cases[4].reason).toMatch(/^Timed out/);
    expect(stopped.cases[5].reason).toBe(STOPPED);
    expect(stopped.notice).toBe(
      "Stopped after 3 time-outs in a row (Case 2, Case 3 and Case 4), so the last 5 cases were not run and score 0. Look for a loop that never ends.",
    );

    // Two, then one that ends (Case 4 passes), then two more: 4 time-outs, never 3 in a row, so all run.
    const reset = await gradeQuestion(timingOut(local, ["Case 2", "Case 3", "Case 5", "Case 6"].map(call)), question, solution);
    expect(failed(reset)).toEqual(["Case 2", "Case 3", "Case 5", "Case 6"]);
    expect(notRun(reset)).toEqual([]);
    expect(reset.score).toBe(5);
    expect(reset.notice).toBeUndefined();

    // The count starts again after the pass: Cases 5, 6 and 7 stop it, and only 8 and 9 are not run.
    const later = await gradeQuestion(timingOut(local, ["Case 2", "Case 3", "Case 5", "Case 6", "Case 7"].map(call)), question, solution);
    expect(notRun(later)).toEqual(["Case 8", "Case 9"]);
    expect(later.score).toBe(2);
    expect(later.notice).toBe(
      "Stopped after 3 time-outs in a row (Case 5, Case 6 and Case 7), so the last 2 cases were not run and score 0. Look for a loop that never ends.",
    );

    // A third time-out in a row in the last case leaves nothing to skip: no note, nothing marked not run.
    const atTheEnd = await gradeQuestion(timingOut(local, ["Case 7", "Case 8", "Case 9"].map(call)), question, solution);
    expect(failed(atTheEnd)).toEqual(["Case 7", "Case 8", "Case 9"]);
    expect(notRun(atTheEnd)).toEqual([]);
    expect(atTheEnd.notice).toBeUndefined();
  } finally {
    await local.close();
  }
});

type Models = { editor: { getModels(): { uri: { path: string }; setValue(v: string): void }[] } };

async function setFile(page: Page, path: string, text: string) {
  await page.waitForFunction((p) => {
    const monaco = (window as unknown as { sivakuMonaco?: Models }).sivakuMonaco;
    return monaco?.editor.getModels().some((m) => m.uri.path.endsWith(p));
  }, path);
  await page.evaluate(
    ([p, t]) => (window as unknown as { sivakuMonaco: Models }).sivakuMonaco.editor.getModels().find((m) => m.uri.path.endsWith(p))!.setValue(t),
    [path, text] as const,
  );
  await expect(page.getByTestId("save-status")).toHaveText("All changes saved");
}

test("in the browser: Test stops after 3 time-outs in a row, the note says so, and a not-run hidden case says why", async ({ page }) => {
  test.setTimeout(8 * 60_000);
  // The ticket price program, looping forever when the age is even. The ages: the sample 20, then
  // 8, 65, 30, 12, 64, 70. So the sample and Case 1 time out, Case 2 (65) ends and starts the count
  // again, then Cases 3, 4 and 5 time out in a row, and Case 6 is not run.
  const TICKET = "cs180/samples/01-ticket-price";
  const solution = loadSolution(join(CONTENT_ROOT, TICKET))["Main.java"];
  const from = "    int age = Integer.parseInt(IO.readln().trim());\n";
  expect(solution).toContain(from);
  const looping = solution.replace(from, `${from}    long spins = 0;\n    while (age % 2 == 0) {\n        spins++;\n    }\n`);

  await openExam(page, "/exams/cs180/samples#1");
  await setFile(page, `${TICKET}/Main.java`, looping);
  await expect(page.getByTestId("starting-java")).toHaveCount(0, { timeout: 4 * 60_000 });
  await page.getByTestId("test").click();
  await expect(page.getByTestId("testcases-header")).toHaveText("TESTCASES   1 / 7 passed, 1 point", { timeout: 6 * 60_000 });
  await expect(page.getByTestId("testcases-notice")).toHaveText(
    "Stopped after 3 time-outs in a row (Case 3, Case 4 and Case 5), so the last case was not run and score 0. Look for a loop that never ends.",
  );
  const row = (name: string) => page.locator(`[data-testid="testcase"][data-name="${name}"]`);
  await expect(row("Case 2")).toHaveAttribute("data-passed", "true");
  // A timed-out hidden case shows only that it did not pass; a not-run one says why.
  await row("Case 5").getByTestId("testcase-toggle").click();
  await expect(row("Case 5").getByTestId("testcase-detail")).toHaveText("Failed: Case 5: did not pass.");
  await row("Case 6").getByTestId("testcase-toggle").click();
  await expect(row("Case 6").getByTestId("testcase-detail")).toHaveText(STOPPED);
  await expect(row("Case 6").getByTestId("testcase-points")).toHaveText("0/1");
});
