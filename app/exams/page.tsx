import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { currentUserId } from "@/auth";
import { GoalNudge } from "@/components/GoalNudge";
import { SiteHeader } from "@/components/SiteHeader";
import { listExams } from "@/lib/content";
import { examCatalog } from "@/lib/content/catalog";
import type { Exam } from "@/lib/content/types";
import { getDb } from "@/lib/db/pool";
import { listGoals } from "@/lib/db/progress";

export const metadata: Metadata = { title: "Exams · sivakuCS" };

export default function ExamsPage() {
  // The sample questions exercise every kind of test: development and the browser tests use them, students don't.
  const courses = examCatalog(listExams(), { includeSamples: process.env.NODE_ENV !== "production" });
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold">Practice exams</h1>
        {courses.map((course) => (
          <section key={course.course} aria-labelledby={`course-${course.course}`} className="flex flex-col gap-6">
            <h2 id={`course-${course.course}`} className="border-b border-line pb-2 text-lg font-semibold">
              {course.title}
            </h2>
            {course.sections.map((section) => (
              <section key={section.key} aria-labelledby={`section-${course.course}-${section.key}`} className="flex flex-col gap-3">
                <h3 id={`section-${course.course}-${section.key}`} className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {section.title}
                </h3>
                <ul className="flex flex-col gap-3">
                  {section.exams.map((exam) => (
                    <li key={exam.id}>
                      <ExamCard exam={exam} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </section>
        ))}
      </main>
      <Suspense fallback={null}>
        <ExamsGoalNudge />
      </Suspense>
    </>
  );
}

/**
 * The goal nudge for Midterms 1 to 3, whose exam pages open the workspace
 * at once: offered here, for the first of them without a goal (and not
 * dismissed in this browser). Midterm 4 offers it on its version page.
 */
async function ExamsGoalNudge() {
  const userId = await currentUserId();
  if (!userId) return null;
  const goals = await listGoals(getDb(), userId);
  const exams = examCatalog(listExams(), { includeSamples: false })
    .flatMap((course) => course.sections.flatMap((section) => section.exams))
    .filter((exam) => !exam.versions && !goals.some((g) => g.examId === exam.id))
    .map((exam) => ({ id: exam.id, title: exam.meta.title }));
  if (exams.length === 0) return null;
  return <GoalNudge userId={userId} exams={exams} />;
}

function ExamCard({ exam }: { exam: Exam }) {
  const points = exam.questions.reduce((sum, q) => sum + q.meta.points, 0);
  const topics = exam.meta.topics ?? [];
  return (
    <Link
      href={`/exams/${exam.id}`}
      data-testid={`exam-${exam.id}`}
      className="group flex flex-col gap-2 rounded border border-line bg-surface p-4 transition-colors hover:border-emerald-600 focus-visible:border-emerald-600 focus-visible:outline-none"
    >
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-medium">
          {exam.meta.title}
          {exam.meta.draft && <span className="ml-2 text-xs font-normal text-muted">(draft)</span>}
        </span>
        <span aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600">
          →
        </span>
      </span>
      <span className="text-sm text-muted">
        {exam.questions.length} questions · {points} points · {exam.meta.minutes} minutes
      </span>
      {topics.length > 0 && (
        <span className="flex flex-wrap gap-1.5 pt-1">
          <span className="sr-only">Topics: </span>
          {topics.map((topic) => (
            <span key={topic} className="rounded border border-line bg-background px-2 py-0.5 text-xs text-foreground/80">
              {topic}
            </span>
          ))}
        </span>
      )}
    </Link>
  );
}
