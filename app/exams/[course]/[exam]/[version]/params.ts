import { listExams } from "@/lib/content";

/**
 * Every version exam, drafts included (their pages 404 in production). With
 * Cache Components a dynamic route must list at least one param, so with no
 * versions at all it lists one that 404s.
 */
export function versionParams(): { course: string; exam: string; version: string }[] {
  const params = listExams()
    .filter((exam) => exam.version)
    .map((exam) => {
      const [course, name, version] = exam.id.split("/");
      return { course, exam: name, version };
    });
  return params.length > 0 ? params : [{ course: "none", exam: "none", version: "none" }];
}
