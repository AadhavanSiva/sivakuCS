// Exams for the site, from generated/content.json (built from content/ by
// `npm run content`; see scripts/build-content.ts). A static import rather
// than reading content/ at runtime, so the deployed site never contains
// solutions and its server bundle does not trace the whole project.
import bundle from "@/generated/content.json";
import type { Exam } from "./types";

// The JSON's inferred types (kind: string, readOnly: never[]) are narrower
// or wider than the declared ones; scripts/build-content.ts writes Exam[].
const exams = (bundle as unknown as { exams: Exam[] }).exams;

export function listExams(): Exam[] {
  return exams;
}

/** An exam by its id, "<course>/<exam>". */
export function getExam(id: string): Exam | undefined {
  return exams.find((exam) => exam.id === id);
}

/**
 * Whether students can open an exam's pages: in production, every exam
 * except drafts (exam.json "draft": true, unreleased; a version of a draft
 * is a draft too). In development, drafts too. Only complete versions of a
 * ladder exam exist as exams (loadExamVersions), so an incomplete one is
 * never open; a ladder exam itself opens as its version page.
 */
export function isOpen(exam: Exam, production = process.env.NODE_ENV === "production"): boolean {
  return !(exam.meta.draft && production);
}

/** An exam students can open (isOpen), by id: "<course>/<exam>", or "<course>/<exam>/<version>". */
export function getOpenExam(id: string): Exam | undefined {
  const exam = getExam(id);
  return exam && isOpen(exam) ? exam : undefined;
}

/** The exam a version belongs to, or the exam itself: where its readiness meter and goal live. */
export function familyOf(exam: Exam): string {
  return exam.version?.family ?? exam.id;
}
