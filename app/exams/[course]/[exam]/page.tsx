import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUserId } from "@/auth";
import { VersionPage } from "@/components/exams/VersionPage";
import { Workspace } from "@/components/workspace/Workspace";
import { getOpenExam, listExams } from "@/lib/content";

type Params = { course: string; exam: string };

export function generateStaticParams(): Params[] {
  // Drafts are left out in production; versions have their own route.
  return listExams()
    .filter((exam) => getOpenExam(exam.id) && !exam.version)
    .map((exam) => {
      const [course, name] = exam.id.split("/");
      return { course, exam: name };
    });
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { course, exam } = await params;
  const found = getOpenExam(`${course}/${exam}`);
  return { title: found ? `${found.meta.title} · sivakuCS` : "sivakuCS" };
}

// The shell does not depend on the URL; only the part that reads params
// waits for them, behind Suspense, so navigation here can be instant.
export default function ExamPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={<div className="flex-1 bg-[#1e1e1e]" aria-busy="true" />}>
      <ExamWorkspace params={params} />
    </Suspense>
  );
}

async function ExamWorkspace({ params }: { params: Promise<Params> }) {
  const { course, exam } = await params;
  // A draft (unreleased) exam 404s in production.
  const found = getOpenExam(`${course}/${exam}`);
  if (!found) notFound();
  // proxy.ts has already sent signed-out visitors away; the browser keeps
  // each user's attempt separately, by this id.
  const userId = await currentUserId();
  if (!userId) redirect("/");
  // A ladder exam (Midterm 4) opens on its version page; each version is an exam of its own.
  if (found.versions) return <VersionPage exam={found} userId={userId} />;
  return <Workspace exam={found} userId={userId} />;
}
