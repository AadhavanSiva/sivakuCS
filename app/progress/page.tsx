import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUserId } from "@/auth";
import { ProgressCard } from "@/components/progress/ProgressCard";
import { SiteHeader } from "@/components/SiteHeader";
import { listExams } from "@/lib/content";
import { examCatalog } from "@/lib/content/catalog";
import { getDb } from "@/lib/db/pool";
import { listGoals, loadHistory, progressCard } from "@/lib/db/progress";

export const metadata: Metadata = { title: "Progress · sivakuCS" };

export default function ProgressPage() {
  return (
    <>
      <SiteHeader />
      <main data-theme="exam" className="flex-1 bg-[#1e1e1e] text-neutral-200">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
          <header className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold text-neutral-100">Progress</h1>
            <p className="text-sm text-neutral-400">
              Your expected score on each exam if you sat it today, from your submitted attempts in the last 30 days. An
              estimate, with a range, not a promise.
            </p>
          </header>
          <Suspense fallback={<p className="text-sm text-neutral-500">Loading…</p>}>
            <Cards />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Cards() {
  const userId = await currentUserId();
  if (!userId) redirect("/");
  const cards = await loadCards(userId);
  return (
    <div className="flex flex-col gap-6">
      {cards.map((card) => (
        <ProgressCard key={card.examId} card={card} />
      ))}
    </div>
  );
}

/** Every exam's card, as of now: the same exams as the exam list (the samples only in development). */
async function loadCards(userId: string) {
  const db = getDb();
  const [history, goals] = await Promise.all([loadHistory(db, userId), listGoals(db, userId)]);
  const now = Date.now();
  return examCatalog(listExams(), { includeSamples: process.env.NODE_ENV !== "production" })
    .flatMap((course) => course.sections)
    .flatMap((section) => section.exams)
    .map((exam) => progressCard(exam, history, goals.find((g) => g.examId === exam.id), now));
}
