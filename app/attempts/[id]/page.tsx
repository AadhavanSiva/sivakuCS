import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUserId } from "@/auth";
import { type CodeView, ScoreReport } from "@/components/report/ScoreReport";
import { SiteHeader } from "@/components/SiteHeader";
import { getExam } from "@/lib/content";
import { getAttemptDetail } from "@/lib/db/attempts";
import { getDb } from "@/lib/db/pool";
import { reportFromAccount } from "@/lib/report/report";

export const metadata: Metadata = { title: "Attempt · sivakuCS" };

export default function AttemptPage({ params }: PageProps<"/attempts/[id]">) {
  return (
    <>
      <SiteHeader />
      <main data-theme="exam" className="flex-1 bg-[#1e1e1e] text-neutral-200">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
          <Link href="/attempts" className="text-sm text-neutral-400 underline hover:text-neutral-200">
            ← My attempts
          </Link>
          <Suspense fallback={<p className="text-sm text-neutral-500">Loading…</p>}>
            <Attempt params={params} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Attempt({ params }: { params: PageProps<"/attempts/[id]">["params"] }) {
  const [{ id }, userId] = await Promise.all([params, currentUserId()]);
  if (!userId) redirect("/");
  // Only the signed-in user's own attempts: anyone else's id is "not found".
  const detail = await getAttemptDetail(getDb(), userId, id);
  if (!detail) notFound();
  const report = reportFromAccount(getExam(detail.attempt.examId), detail);
  const lastCode: Record<string, CodeView | null> = Object.fromEntries(
    report.questions.map((q) => {
      const code = detail.lastCode.find((c) => c.questionId === q.id);
      return [q.id, code ? { files: code.files, fromThisAttempt: code.attemptId === detail.attempt.id, submittedAt: code.submittedAt } : null];
    }),
  );
  return (
    <ScoreReport
      report={report}
      userId={userId}
      kicker="Attempt"
      testids={{ total: "attempt-total", when: "attempt-when", row: "attempt-q" }}
      lastCode={lastCode}
      review="open-all"
    />
  );
}
