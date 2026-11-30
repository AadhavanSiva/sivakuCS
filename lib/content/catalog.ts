// The exam list's shape: a heading per course, then a section per midterm.
// Grouping goes by folder name, so a new exam slots in without code changes:
// content/cs180/midterm-1-retake joins "Midterm 1", content/cs180/midterm-4
// opens "Midterm 4", and content/<course>/... opens a new course.
import type { Exam } from "./types";

export type ExamSection = { key: string; title: string; exams: Exam[] };
export type CourseCatalog = { course: string; title: string; sections: ExamSection[] };

/** Course folder → the name students know it by; others show the folder name in capitals. */
const COURSE_TITLES: Record<string, string> = { cs180: "CS 18000" };

/** Sample exams: development and the browser tests use them; students never see them. */
const SAMPLES = "samples";

/** Midterms in number order, then any other exams by title, then Samples. */
function section(slug: string): { key: string; title: string; rank: number } {
  const midterm = /^midterm-(\d+)(?:-|$)/.exec(slug);
  if (midterm) return { key: `midterm-${Number(midterm[1])}`, title: `Midterm ${Number(midterm[1])}`, rank: Number(midterm[1]) };
  if (slug === SAMPLES) return { key: SAMPLES, title: "Samples", rank: Number.MAX_SAFE_INTEGER };
  return { key: slug, title: "", rank: Number.MAX_SAFE_INTEGER - 1 };
}

/**
 * Exams grouped for the exam list, keeping the content order inside each
 * section. The samples and drafts (exam.json "draft": true) are for
 * development only: listed only with includeSamples. A ladder exam is
 * listed once (it opens its version page), never its versions.
 */
export function examCatalog(exams: Exam[], { includeSamples }: { includeSamples: boolean }): CourseCatalog[] {
  const courses = new Map<string, Map<string, ExamSection & { rank: number }>>();
  for (const exam of exams) {
    const [course, slug] = exam.id.split("/");
    if ((slug === SAMPLES || exam.meta.draft) && !includeSamples) continue;
    // A version of a ladder exam is reached from that exam's version page.
    if (exam.version) continue;
    const s = section(slug);
    const sections = courses.get(course) ?? new Map();
    courses.set(course, sections);
    // An exam that is no midterm is its own section, under its title.
    const existing = sections.get(s.key) ?? { key: s.key, title: s.title || exam.meta.title, rank: s.rank, exams: [] };
    existing.exams.push(exam);
    sections.set(s.key, existing);
  }
  return [...courses].map(([course, sections]) => ({
    course,
    title: COURSE_TITLES[course] ?? course.toUpperCase(),
    sections: [...sections.values()]
      .sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title))
      .map(({ key, title, exams }) => ({ key, title, exams })),
  }));
}
