// Question banks with versions (no browser): the two naming schemes
// (variant-a, ... and the difficulty ladder easy-1, medium-1..4, hard-1..2),
// which version an exam serves, and that Midterms 1 to 3 load as before.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { examCatalog } from "../lib/content/catalog";
import { CONTENT_ROOT, loadExam, questionDirs, variantDirs } from "../lib/content/load";
import { benchmarkVersion, difficultyOf, slotOf, sortVersions, variantOf } from "../lib/content/variant";

const LADDER = ["hard-2", "medium-3", "easy-1", "medium-1", "hard-1", "medium-4", "medium-2"];

test("the ladder sorts easy, medium, hard, each by number, and serves medium-1", () => {
  expect(sortVersions(LADDER)).toEqual(["easy-1", "medium-1", "medium-2", "medium-3", "medium-4", "hard-1", "hard-2"]);
  expect(sortVersions(["medium-10", "medium-2"])).toEqual(["medium-2", "medium-10"]);
  expect(benchmarkVersion(LADDER)).toBe("medium-1");
  // Without a medium-1 yet, the first medium; with no medium at all, the first in order.
  expect(benchmarkVersion(["easy-1", "medium-2", "hard-1"])).toBe("medium-2");
  expect(benchmarkVersion(["hard-1", "easy-1"])).toBe("easy-1");
  // Midterms 1 to 3: variant-a first.
  expect(benchmarkVersion(["variant-b", "variant-a"])).toBe("variant-a");
});

test("a version's slot and stored name, in both schemes", () => {
  expect(slotOf("cs180/midterm-4/slot-02/medium-1")).toBe("cs180/midterm-4/slot-02");
  expect(slotOf("cs180/midterm-4/slot-02/hard-2")).toBe("cs180/midterm-4/slot-02");
  expect(slotOf("cs180/midterm-1/slot-09/variant-a")).toBe("cs180/midterm-1/slot-09");
  expect(slotOf("cs180/samples/01-hello")).toBe("cs180/samples/01-hello");
  expect(variantOf("cs180/midterm-1/slot-09/variant-a")).toBe("a");
  expect(variantOf("cs180/midterm-4/slot-02/easy-1")).toBe("easy-1");
  expect(variantOf("cs180/samples/01-hello")).toBeNull();
  expect(difficultyOf({})).toBe("medium");
  expect(difficultyOf({ difficulty: "hard" })).toBe("hard");
});

test("a slot with all seven versions: the exam serves medium-1, verify sees all seven in order", () => {
  const root = mkdtempSync(join(tmpdir(), "versions-"));
  try {
    const exam = join(root, "course", "exam");
    for (const version of [...LADDER, "notes", "variant-x-old"]) mkdirSync(join(exam, "slot-01", version), { recursive: true });
    writeFileSync(join(exam, "exam.json"), "{}");
    const names = (dirs: string[]) => dirs.map((d) => d.slice(join(exam, "slot-01").length + 1));
    expect(names(questionDirs(exam))).toEqual(["medium-1"]);
    expect(names(questionDirs(exam, { allVariants: true }))).toEqual(sortVersions(LADDER));
    expect(names(variantDirs(join(exam, "slot-01")))).toEqual(sortVersions(LADDER));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a draft exam is for development only: off the exam list in production, and its pages 404", async () => {
  // No exam is a draft now Midterm 4 is released, so this one plays one.
  const [m3, m4, samples] = ["midterm-3", "midterm-4", "samples"].map((name) => loadExam(join(CONTENT_ROOT, "cs180", name)));
  expect(m4.meta.draft).toBeUndefined();
  const draft = { ...m4, id: "cs180/midterm-5", meta: { ...m4.meta, title: "Midterm 5", draft: true } };
  const exams = [m3, m4, draft, samples];
  const listed = (includeSamples: boolean) => examCatalog(exams, { includeSamples }).flatMap((c) => c.sections.flatMap((s) => s.exams.map((e) => e.id)));
  expect(listed(false)).toEqual(["cs180/midterm-3", "cs180/midterm-4"]);
  expect(listed(true)).toEqual(["cs180/midterm-3", "cs180/midterm-4", "cs180/midterm-5", "cs180/samples"]);

  // isOpen (the exam and results pages): closed for a draft in production only.
  const { getOpenExam, isOpen } = await import("../lib/content");
  expect(isOpen(draft, true)).toBe(false);
  expect(isOpen(draft, false)).toBe(true);
  const env = process.env as Record<string, string | undefined>;
  const before = env.NODE_ENV;
  try {
    env.NODE_ENV = "production";
    expect(getOpenExam("cs180/midterm-4")?.id).toBe("cs180/midterm-4");
    expect(getOpenExam("cs180/midterm-4/medium-1")?.id).toBe("cs180/midterm-4/medium-1");
    expect(getOpenExam("cs180/midterm-4/medium-3")).toBeUndefined();
    expect(getOpenExam("cs180/midterm-3")?.id).toBe("cs180/midterm-3");
  } finally {
    env.NODE_ENV = before;
  }
});

test("Midterms 1 to 3 serve variant-a with no difficulty (medium); Midterm 4 serves medium-1 of six slots, 100 points", () => {
  for (const name of ["midterm-1", "midterm-2", "midterm-3"]) {
    const exam = loadExam(join(CONTENT_ROOT, "cs180", name));
    expect(exam.questions.every((q) => q.id.endsWith("/variant-a") && q.meta.difficulty === undefined)).toBe(true);
    expect(exam.questions.every((q) => difficultyOf(q.meta) === "medium")).toBe(true);
  }
  const m4 = loadExam(join(CONTENT_ROOT, "cs180", "midterm-4"));
  expect(m4.meta.minutes).toBe(60);
  expect(m4.questions.map((q) => q.id.split("/").slice(2).join("/"))).toEqual(
    [1, 2, 3, 4, 5, 6].map((n) => `slot-0${n}/medium-1`),
  );
  expect(m4.questions.map((q) => q.meta.points)).toEqual([16, 16, 14, 18, 18, 18]);
  expect(m4.questions.every((q) => q.meta.difficulty === "medium")).toBe(true);
  // The sample is a visible test worth 0; the hidden tests carry all the points.
  for (const q of m4.questions) {
    const samples = q.tests.cases.filter((c) => c.sample);
    expect(samples.length, q.id).toBe(1);
    expect(samples[0].points, q.id).toBe(0);
    expect(q.tests.cases.filter((c) => !c.sample).reduce((s, c) => s + c.points, 0), q.id).toBe(q.meta.points);
  }
});
