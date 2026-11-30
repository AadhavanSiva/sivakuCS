// Reads exams and questions from content/ with the filesystem. For scripts
// and tests only (npm run verify, npm run content, the browser tests); the
// site itself imports the generated bundle through lib/content/index.ts, so
// solutions and broken variants are never part of what it deploys.
//
//   content/<course>/<exam>/exam.json        title, minutes, instructions
//   content/<course>/<exam>/reference.md     reference sheet for the whole exam
//   content/<course>/<exam>/<nn-slug>/       one question; see lib/grading/types.ts
//   content/<course>/<exam>/slot-NN/<version>/  or one version of a bank question (questionDirs):
//                                            variant-a, ... or easy-1, medium-1..4, hard-1..2 (variant.ts)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import type { JavaFiles } from "../java/programs";
import type { Question, QuestionMeta, TestsFile } from "../grading/types";
import type { Exam, ExamMeta, ExamVersion } from "./types";
import { BENCHMARK_VERSION, LADDER_VERSIONS, VERSION_NAME, benchmarkVersion, difficultyOfName, sortVersions, versionLabel } from "./variant";

export type { Exam, ExamMeta };

export const CONTENT_ROOT = join(process.cwd(), "content");

export function readJson<T>(file: string): T {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as T;
  } catch (error) {
    throw new Error(`${file}: ${error instanceof Error ? error.message : error}`);
  }
}

/** Every file under `dir` by relative path with "/" separators; {} if there is no such directory. */
export function readFiles(dir: string): JavaFiles {
  const files: JavaFiles = {};
  if (!existsSync(dir)) return files;
  const walk = (current: string) => {
    for (const name of readdirSync(current).sort()) {
      const path = join(current, name);
      if (statSync(path).isDirectory()) walk(path);
      else files[relative(dir, path).split(sep).join("/")] = readFileSync(path, "utf8");
    }
  };
  walk(dir);
  return files;
}

const subdirs = (dir: string, pattern: RegExp) =>
  readdirSync(dir)
    .filter((name) => pattern.test(name) && statSync(join(dir, name)).isDirectory())
    .sort();

/** The versions of a slot folder, in serving order (variant.ts sortVersions): variant-a, ... or easy-1, medium-1, ... */
export function variantDirs(slotDir: string): string[] {
  return sortVersions(subdirs(slotDir, VERSION_NAME)).map((name) => join(slotDir, name));
}

/**
 * Question folders in an exam, in order. A folder named like "01-something"
 * is one question. A folder named like "slot-01" is one question of the exam
 * with interchangeable versions (a question bank): variant-a, variant-b, ...
 * or the difficulty ladder easy-1, medium-1..4, hard-1..2. The exam serves
 * the benchmark version: medium-1 on the ladder, else the first. With
 * `allVariants`, every version of every slot, for npm run verify.
 */
export function questionDirs(examDir: string, { allVariants = false } = {}): string[] {
  return subdirs(examDir, /^(\d{2}-[a-z0-9-]+|slot-\d{2})$/).flatMap((name) => {
    const dir = join(examDir, name);
    if (!name.startsWith("slot-")) return [dir];
    const versions = subdirs(dir, VERSION_NAME);
    if (versions.length === 0) throw new Error(`${dir}: a slot needs at least one version folder (variant-a, or medium-1 and so on)`);
    return allVariants ? variantDirs(dir) : [join(dir, benchmarkVersion(versions)!)];
  });
}

/** Exam folders: content/<course>/<exam> containing an exam.json. */
export function examDirs(root = CONTENT_ROOT): string[] {
  if (!existsSync(root)) return [];
  const dirs: string[] = [];
  for (const course of readdirSync(root).sort()) {
    const courseDir = join(root, course);
    if (!statSync(courseDir).isDirectory()) continue;
    for (const exam of readdirSync(courseDir).sort()) {
      if (existsSync(join(courseDir, exam, "exam.json"))) dirs.push(join(courseDir, exam));
    }
  }
  return dirs;
}

const idOf = (dir: string, root: string) => relative(root, dir).split(sep).join("/");

/** Each subfolder of dir/name as files: alternates/<set>/, implementations/<name>/. */
const folders = (dir: string, name: string): Record<string, JavaFiles> =>
  Object.fromEntries(
    (existsSync(join(dir, name)) ? subdirs(join(dir, name), /^[a-z0-9-]+$/) : []).map((sub) => [
      sub,
      readFiles(join(dir, name, sub)),
    ]),
  );

/** The exam folder a question folder is in: the nearest one up with an exam.json. */
function examDirOf(dir: string): string | null {
  for (let d = dirname(dir); d !== dirname(d); d = dirname(d)) {
    if (existsSync(join(d, "exam.json"))) return d;
  }
  return null;
}

/** sheets/<name>.md in the question's exam folder, for a question with its own reference sheet. */
export function sheetPath(questionDir: string, name: string): string {
  return join(examDirOf(questionDir) ?? dirname(questionDir), "sheets", `${name}.md`);
}

export function loadQuestion(dir: string, root = CONTENT_ROOT): Question {
  const meta = readJson<QuestionMeta>(join(dir, "meta.json"));
  const sheet = meta.reference ? sheetPath(dir, meta.reference) : null;
  return {
    id: idOf(dir, root),
    meta,
    description: readFileSync(join(dir, "question.md"), "utf8"),
    starter: readFiles(join(dir, "starter")),
    given: readFiles(join(dir, "given")),
    harness: readFiles(join(dir, "harness")),
    helpers: readFiles(join(dir, "helpers")),
    alternates: folders(dir, "alternates"),
    implementations: folders(dir, "implementations"),
    ...(sheet && existsSync(sheet) ? { reference: readFileSync(sheet, "utf8") } : {}),
    tests: readJson<TestsFile>(join(dir, "tests.json")),
  };
}

export function loadExam(dir: string, root = CONTENT_ROOT): Exam {
  return {
    id: idOf(dir, root),
    meta: readJson<ExamMeta>(join(dir, "exam.json")),
    reference: readFileSync(join(dir, "reference.md"), "utf8"),
    questions: questionDirs(dir).map((q) => loadQuestion(q, root)),
  };
}

/** Whether an exam is offered as whole-exam versions: some slot's versions are on the ladder (easy-1, medium-1...). */
export function isLadderExam(examDir: string): boolean {
  return subdirs(examDir, /^slot-\d{2}$/).some((slot) => subdirs(join(examDir, slot), VERSION_NAME).some((v) => difficultyOfName(v) !== null));
}

/**
 * A ladder exam with its versions: the exam itself (the benchmark's
 * questions, with the list of versions), then one exam per complete version
 * (every slot has it), with that version of every slot. An incomplete
 * version is listed as not available and has no exam, so it can't be opened.
 * Any other exam comes back alone, as loadExam reads it.
 */
export function loadExamVersions(dir: string, root = CONTENT_ROOT): Exam[] {
  const exam = loadExam(dir, root);
  if (!isLadderExam(dir)) return [exam];
  const slots = subdirs(dir, /^slot-\d{2}$/).map((slot) => join(dir, slot));
  const versions: ExamVersion[] = LADDER_VERSIONS.map((name) => ({
    name,
    label: versionLabel(name),
    difficulty: difficultyOfName(name)!,
    benchmark: name === BENCHMARK_VERSION,
    available: slots.length > 0 && slots.every((slot) => existsSync(join(slot, name, "meta.json"))),
    id: `${exam.id}/${name}`,
  }));
  const versionExams = versions
    .filter((v) => v.available)
    .map(
      (v): Exam => ({
        ...exam,
        id: v.id,
        meta: { ...exam.meta, title: `${exam.meta.title} · ${v.label}` },
        questions: slots.map((slot) => loadQuestion(join(slot, v.name), root)),
        version: { family: exam.id, name: v.name, label: v.label, difficulty: v.difficulty },
      }),
    );
  return [{ ...exam, versions }, ...versionExams];
}

/** The reference solution's editable files. Never sent to the browser. */
export function loadSolution(questionDir: string): JavaFiles {
  return readFiles(join(questionDir, "solution"));
}

/**
 * Other correct solutions in different styles (solutions/<name>/: a
 * synchronized block instead of a synchronized method, a Thread subclass
 * instead of a Runnable...). Never sent to the browser; each must pass
 * every case, as solution/ does.
 */
export function loadOtherSolutions(questionDir: string): Record<string, JavaFiles> {
  return Object.fromEntries(Object.entries(folders(questionDir, "solutions")).map(([name, files]) => [`solutions/${name}`, files]));
}

/**
 * The deliberately wrong solutions: broken/ holding the editable files
 * directly is one variant; subfolders of broken/ are one variant each.
 */
export function loadBrokenVariants(questionDir: string): Record<string, JavaFiles> {
  const dir = join(questionDir, "broken");
  if (!existsSync(dir)) return {};
  const variants: Record<string, JavaFiles> = {};
  const direct: JavaFiles = {};
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) variants[`broken/${name}`] = readFiles(path);
    else direct[name] = readFileSync(path, "utf8");
  }
  if (Object.keys(direct).length > 0) variants.broken = direct;
  return variants;
}
