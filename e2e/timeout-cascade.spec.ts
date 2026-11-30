// A time-out fails only its own case: the browser restarts Java (after
// giving the old worker's memory time to be released, RESTART_DELAY_MS),
// and the cases after it run on the fresh JVM and score as on the JDK. If
// Java does not come back, the grader starts it once more, and if that
// fails too, the rest are not run and the feedback says so.
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { CONTENT_ROOT, loadQuestion, loadSolution } from "../lib/content/load";
import { gradeQuestion } from "../lib/grading/grade";
import type { GradeResult } from "../lib/grading/types";
import { type JavaBackend, JavaTimeoutError } from "../lib/java/backend";
import { LocalJava } from "../scripts/lib/local-java";
import { openLab } from "./helpers";

const summary = (r: GradeResult) => ({ score: r.score, failed: r.cases.filter((c) => !c.passed).map((c) => c.name) });

/** A correct solution with an infinite loop in one case only. */
const LOOPS = [
  {
    // Output style: the loop never ends when the divisor is 0 (Case 2 alone uses 0). A plain spin.
    dir: "midterm-1/slot-03/variant-a",
    file: "Main.java",
    from: `    if (divisor == 0) {`,
    to: `    while (divisor == 0) {\n        dividend++;\n    }\n    if (divisor == 0) {`,
    fails: ["Case 2"],
  },
  {
    // Harness style: new Dimmer(14) never returns (Case 2 alone uses 14). (A loop filling a list ends
    // sooner in CheerpJ, with an exception when the list cannot grow, so it would not time out.)
    dir: "midterm-2/slot-03/variant-a",
    file: "Dimmer.java",
    from: `        setLevel(level);`,
    to: `        long tries = 0;\n        while (level == 14) {\n            tries++;\n        }\n        setLevel(level);`,
    fails: ["Case 2"],
  },
  {
    // Scripted model: one job (Case 2's) loops copying an ever-longer transcript, as a runaway
    // agent loop does: the heap fills, the case that used to crash the whole tab.
    dir: "midterm-4/slot-01/medium-1",
    file: "Steward.java",
    from: `        transcript = new ArrayList<>();`,
    to: `        List<List<String>> copies = new ArrayList<>();\n        List<String> growing = new ArrayList<>();\n        while (job.equals("restock the printer")) {\n            growing.add("DO order more paper");\n            copies.add(new ArrayList<>(growing));\n        }\n        transcript = new ArrayList<>();`,
    fails: ["Case 2"],
  },
];

function looping(l: (typeof LOOPS)[number]) {
  const dir = join(CONTENT_ROOT, "cs180", l.dir);
  const solution = loadSolution(dir);
  expect(solution[l.file]).toContain(l.from);
  return { question: loadQuestion(dir), solution, files: { ...solution, [l.file]: solution[l.file].replace(l.from, l.to) } };
}

test("an infinite loop in one case loses only that case's points, in the browser as on the JDK (Midterms 1, 2 and 4)", async ({ page }) => {
  test.setTimeout(10 * 60_000);
  let crashed = false;
  page.on("crash", () => (crashed = true));
  await openLab(page);
  const local = new LocalJava();
  try {
    for (const l of LOOPS) {
      const { question, solution, files } = looping(l);
      const lost = question.tests.cases.filter((c) => l.fails.includes(c.name)).reduce((s, c) => s + c.points, 0);
      const expected = await gradeQuestion(local, question, files);
      expect(summary(expected), `${l.dir} on the JDK`).toEqual({ score: question.meta.points - lost, failed: l.fails });
      // The Test button's path: the grader and the JVM both in the page.
      const actual = await page.evaluate(([q, f]) => window.sivakuGrade!(q, f), [question, files] as const);
      expect(crashed, `${l.dir}: the tab crashed`).toBe(false);
      expect(summary(actual), l.dir).toEqual(summary(expected));
      expect(actual.cases.find((c) => c.name === l.fails[0])!.reason, l.dir).toMatch(/^Timed out/);
      expect(actual.notice, l.dir).toBeUndefined();
      // The JVM after the restart grades the correct solution in full.
      const after = await page.evaluate(([q, f]) => window.sivakuGrade!(q, f), [question, solution] as const);
      expect(after.score, `${l.dir}: the solution after the restart`).toBe(question.meta.points);
    }
  } finally {
    await local.close();
  }
});

/**
 * The JDK, except that one harness call times out and Java then does not
 * answer until retry() is called (and, with retryWorks false, not even then),
 * as when the browser's restart stalls.
 */
function stallingRestart(java: JavaBackend, timesOut: string, retryWorks: boolean) {
  let down = false;
  const log = { retries: 0 };
  const backend: JavaBackend = {
    paths: java.paths,
    async call(method, args, options) {
      if (down) throw new Error("Java could not start: the download stalled.");
      if (method === "callHarnessWith" && args[2] === timesOut) {
        down = true;
        throw new JavaTimeoutError(options?.timeoutMs ?? 0);
      }
      return java.call(method, args, options);
    },
    retry() {
      log.retries++;
      if (retryWorks) down = false;
    },
  };
  return { backend, log };
}

test("if Java does not come back after a time-out, it is started once more; if that fails, the rest are not run and the feedback says so", async () => {
  const dir = join(CONTENT_ROOT, "cs180", "midterm-2", "slot-03", "variant-a");
  const question = loadQuestion(dir);
  const solution = loadSolution(dir);
  const local = new LocalJava();
  try {
    // The second start works: only the timed-out case fails, and the feedback says Java was started again.
    const once = stallingRestart(local, "constructorAboveRange", true);
    const recovered = await gradeQuestion(once.backend, question, solution);
    expect(once.log.retries).toBe(1);
    expect(summary(recovered)).toEqual({ score: question.meta.points - 1, failed: ["Case 2"] });
    expect(recovered.notice).toBe(
      "Java did not restart by itself after the time-out in Case 2, so it was started again; the cases after it ran as usual.",
    );

    // Neither start works: the cases after it are not run, and say why.
    const never = stallingRestart(local, "constructorAboveRange", false);
    const failed = await gradeQuestion(never.backend, question, solution);
    expect(never.log.retries).toBe(1);
    const after = question.tests.cases.slice(3).map((c) => c.name);
    expect(summary(failed)).toEqual({ score: 1, failed: ["Case 2", ...after] });
    expect(failed.cases[3].reason).toBe("Not run: Java could not be restarted after the time-out in Case 2.");
    expect(failed.notice).toBe(
      "Java could not be restarted after the time-out in Case 2, even on a second try, so the cases after it were not run. Press Test again.",
    );
  } finally {
    await local.close();
  }
});
