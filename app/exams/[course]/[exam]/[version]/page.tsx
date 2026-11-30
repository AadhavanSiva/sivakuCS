// One version of a ladder exam (Midterm 4 on), e.g. /exams/cs180/midterm-4/medium-2:
// an exam of its own, with its own attempt, browser storage and results.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUserId } from "@/auth";
import { Workspace } from "@/components/workspace/Workspace";
import { getOpenExam } from "@/lib/content";
import { versionParams } from "./params";

type Params = { course: string; exam: string; version: string };

export function generateStaticParams(): Params[] {
  return versionParams();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { course, exam, version } = await params;
  const found = getOpenExam(`${course}/${exam}/${version}`);
  return { title: found?.version ? `${found.meta.title} · sivakuCS` : "sivakuCS" };
}

// As on the exam page: the URL is read only behind Suspense, so navigation here can be instant.
export default function VersionExamPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={<div className="flex-1 bg-[#1e1e1e]" aria-busy="true" />}>
      <VersionWorkspace params={params} />
    </Suspense>
  );
}

async function VersionWorkspace({ params }: { params: Promise<Params> }) {
  const { course, exam, version } = await params;
  // Only complete versions exist as exams; a draft's versions 404 in production.
  const found = getOpenExam(`${course}/${exam}/${version}`);
  if (!found?.version) notFound();
  const userId = await currentUserId();
  if (!userId) redirect("/");
  return <Workspace exam={found} userId={userId} />;
}
