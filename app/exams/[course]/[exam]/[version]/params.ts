import { listExams } from "@/lib/content";

/**
 * Every version on a ladder exam's version page, complete or not: the
 * complete ones open, and listing the others too means production
 * prerenders them as a real 404 (status 404), not a 404 page streamed
 * with status 200. Drafts are included (their pages 404 in production).
 * With Cache Components a dynamic route must list at least one param, so
 * with no ladder exams at all it lists one that 404s.
 */
export function versionParams(): { course: string; exam: string; version: string }[] {
  const params = listExams()
    .filter((exam) => exam.versions)
    .flatMap((exam) => {
      const [course, name] = exam.id.split("/");
      return exam.versions!.map((v) => ({ course, exam: name, version: v.name }));
    });
  return params.length > 0 ? params : [{ course: "none", exam: "none", version: "none" }];
}
