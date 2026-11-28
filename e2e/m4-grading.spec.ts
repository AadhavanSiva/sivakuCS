// Midterm 4 grading (private exam specs, sections 12 and 14): the graders
// in the sandbox's sivaku.harness package, and every Midterm 4 question
// grading the same in the browser as on the JDK.
//
// - ScriptedModel, RecordingTools and RecordingApprover record every call,
//   so a hidden test can check the returned value, the exact transcript and
//   each fake's calls. The approver is proven here on an approver loop at the
//   practice test's level (a fixture, not served): Midterm 4's medium-1 for
//   slot 1 uses a toolbox instead.
// - RecordingStack and Fields.only (slot 6), Check.bothWays (slot 4) and the
//   JUnit mutation scoring (slot 2) are proven by the questions themselves,
//   each with a broken solution per trap (npm run verify), and here in CheerpJ.
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { CONTENT_ROOT, loadBrokenVariants, loadExam, loadOtherSolutions, loadSolution, questionDirs } from "../lib/content/load";
import { gradeQuestion } from "../lib/grading/grade";
import type { GradeResult, Question } from "../lib/grading/types";
import type { JavaFiles } from "../lib/java/programs";
import { LocalJava } from "../scripts/lib/local-java";
import { inBrowser } from "./helpers";

const summary = (r: GradeResult) => ({ score: r.score, cases: r.cases.map((c) => `${c.name}: ${c.passed ? "pass" : "fail"}`) });

// ---- the approver fake, on an approver loop ---------------------------------

const GIVEN: JavaFiles = {
  "Model.java": "import java.util.List;\npublic interface Model { String reply(List<String> transcript); }\n",
  "Tools.java": "public interface Tools { String run(String request); }\n",
  "Approver.java": "public interface Approver { boolean approves(String request); }\n",
};

const HARNESS = `import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.RecordingApprover;
import sivaku.harness.RecordingTools;
import sivaku.harness.ScriptedModel;

public class Harness {
    public static void approved() {
        ScriptedModel model = ScriptedModel.of("DO water the ferns", "DONE watered");
        RecordingTools tools = new RecordingTools().answering(r -> "ok: " + r);
        RecordingApprover approver = RecordingApprover.approvingAll();
        Gardener g = new Gardener(model::reply, tools::run, approver::approves, 4);
        Check.equal("result", "watered", g.run("care for the plants"));
        Check.lines("transcript", List.of("JOB care for the plants", "DO water the ferns", "OK ok: water the ferns", "DONE watered"), g.transcript);
        approver.checkAsked("approved", "water the ferns");
        tools.checkRuns("approved", "run(water the ferns)");
        model.checkAsks("approved", 2);
        model.checkSawWholeTranscript("approved", g.transcript);
    }

    public static void refusedNeverRuns() {
        ScriptedModel model = ScriptedModel.of("DO uproot the roses", "DONE left them");
        RecordingTools tools = new RecordingTools();
        RecordingApprover approver = RecordingApprover.refusing(r -> r.startsWith("uproot"));
        Gardener g = new Gardener(model::reply, tools::run, approver::approves, 4);
        Check.equal("result", "left them", g.run("tidy up"));
        Check.lines("transcript", List.of("JOB tidy up", "DO uproot the roses", "REFUSED uproot the roses", "DONE left them"), g.transcript);
        approver.checkAsked("refused", "uproot the roses");
        tools.checkRuns("refused");
    }

    public static void refusalUsesAStep() {
        ScriptedModel model = ScriptedModel.of().thenAlways("DO uproot everything");
        RecordingTools tools = new RecordingTools();
        RecordingApprover approver = RecordingApprover.refusing(r -> true);
        Gardener g = new Gardener(model::reply, tools::run, approver::approves, 3);
        Check.equal("result", "STOPPED", g.run("clear the bed"));
        model.checkAsks("three refusals", 3);
        approver.checkAsked("three refusals", "uproot everything", "uproot everything", "uproot everything");
    }
}
`;

const CORRECT = `import java.util.ArrayList;
import java.util.List;

public class Gardener {
    private final Model model;
    private final Tools tools;
    private final Approver approver;
    private final int maxSteps;
    public List<String> transcript = new ArrayList<>();

    public Gardener(Model model, Tools tools, Approver approver, int maxSteps) {
        this.model = model;
        this.tools = tools;
        this.approver = approver;
        this.maxSteps = maxSteps;
    }

    public String run(String job) {
        transcript = new ArrayList<>();
        transcript.add("JOB " + job);
        for (int step = 0; step < maxSteps; step++) {
            String reply = model.reply(transcript);
            transcript.add(reply);
            if (reply.startsWith("DONE ")) {
                return reply.substring(5);
            }
            if (reply.startsWith("DO ")) {
                String request = reply.substring(3);
                if (approver.approves(request)) {
                    transcript.add("OK " + tools.run(request));
                } else {
                    transcript.add("REFUSED " + request);
                }
            }
        }
        return "STOPPED";
    }
}
`;

const APPROVER_LOOP: Question = {
  id: "e2e/approver-loop",
  meta: { title: "Approver loop", points: 3, editable: ["Gardener.java"], readOnly: Object.keys(GIVEN) },
  description: "",
  starter: {},
  given: GIVEN,
  harness: { "Harness.java": HARNESS },
  tests: {
    kind: "harness",
    cases: [
      { name: "approved", points: 1, call: "approved" },
      { name: "refused", points: 1, call: "refusedNeverRuns" },
      { name: "refusal uses a step", points: 1, call: "refusalUsesAStep" },
    ],
  },
};

const variant = (from: string, to: string) => {
  expect(CORRECT).toContain(from);
  return { "Gardener.java": CORRECT.replace(from, to) };
};

const APPROVER_BROKEN: { name: string; files: JavaFiles; fails: string[] }[] = [
  {
    name: "runs the tool before asking",
    files: variant(`if (approver.approves(request)) {
                    transcript.add("OK " + tools.run(request));`, `String output = tools.run(request);
                if (approver.approves(request)) {
                    transcript.add("OK " + output);`),
    fails: ["refused"],
  },
  {
    name: "a refusal does not use a step",
    files: variant(`transcript.add("REFUSED " + request);`, `transcript.add("REFUSED " + request);
                    step--;`),
    fails: ["refusal uses a step"],
  },
  {
    name: "the result before the reply",
    files: variant(`            transcript.add(reply);
            if (reply.startsWith("DONE ")) {`, `            if (reply.startsWith("DONE ")) {
                transcript.add(reply);`),
    fails: ["approved", "refused"],
  },
];

test("the fake model, tools and approver record every call: an approver loop and its broken solutions (JDK)", async () => {
  const java = new LocalJava();
  try {
    expect(summary(await gradeQuestion(java, APPROVER_LOOP, { "Gardener.java": CORRECT })).score).toBe(3);
    for (const broken of APPROVER_BROKEN) {
      const graded = await gradeQuestion(java, APPROVER_LOOP, broken.files);
      expect(graded.compiled, broken.name).toBe(true);
      expect(graded.cases.filter((c) => !c.passed).map((c) => c.name), broken.name).toEqual(broken.fails);
    }
  } finally {
    await java.close();
  }
});

// ---- every Midterm 4 question, in the browser --------------------------------

test("Midterm 4 starters, solutions and broken solutions grade the same in the browser as on the JDK", async ({ page }) => {
  test.setTimeout(15 * 60_000);
  const examDir = join(CONTENT_ROOT, "cs180", "midterm-4");
  const exam = loadExam(examDir);
  const dirs = questionDirs(examDir);
  const local = new LocalJava();
  const browser = await inBrowser(page);
  try {
    // The approver loop too: the fakes work in CheerpJ.
    for (const files of [{ "Gardener.java": CORRECT }, ...APPROVER_BROKEN.map((b) => b.files)]) {
      expect(summary(await gradeQuestion(browser, APPROVER_LOOP, files))).toEqual(summary(await gradeQuestion(local, APPROVER_LOOP, files)));
    }
    for (const [i, question] of exam.questions.entries()) {
      const variants: Record<string, JavaFiles> = {
        starter: question.starter,
        solution: loadSolution(dirs[i]),
        ...loadOtherSolutions(dirs[i]),
        ...loadBrokenVariants(dirs[i]),
      };
      for (const [name, files] of Object.entries(variants)) {
        const expected = await gradeQuestion(local, question, files);
        const actual = await gradeQuestion(browser, question, files);
        expect(summary(actual), `${question.id} ${name}`).toEqual(summary(expected));
        if (name.startsWith("broken")) expect(actual.cases.some((c) => !c.sample && !c.passed), `${question.id} ${name}`).toBe(true);
        if (name.startsWith("solution")) expect(actual.score, `${question.id} ${name}`).toBe(question.meta.points);
      }
    }
  } finally {
    await local.close();
  }
});
