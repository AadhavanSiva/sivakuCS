import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUserId } from "@/auth";
import { Results } from "@/components/results/Results";
import { getOpenExam } from "@/lib/content";
import { versionParams } from "../params";

type Params = { course: string; exam: string; version: string };

export function generateStaticParams(): Params[] {
  return versionParams();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { course, exam, version } = await params;
  const found = getOpenExam(`${course}/${exam}/${version}`);
  return { title: found?.version ? `Results: ${found.meta.title} · sivakuCS` : "sivakuCS" };
}

export default function VersionResultsPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={<div className="flex-1 bg-[#1e1e1e]" aria-busy="true" />}>
      <VersionResults params={params} />
    </Suspense>
  );
}

async function VersionResults({ params }: { params: Promise<Params> }) {
  const { course, exam, version } = await params;
  const found = getOpenExam(`${course}/${exam}/${version}`);
  if (!found?.version) notFound();
  const userId = await currentUserId();
  if (!userId) redirect("/");
  return <Results exam={found} userId={userId} />;
}
