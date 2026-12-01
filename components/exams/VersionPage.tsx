// A ladder exam's version page (Midterm 4 on): one card per whole-exam
// version, in ladder order. A version opens only when every slot has it;
// the others show as "Coming soon". Each card shows the student's best and
// last score on that version.
import Link from "next/link";
import { GoalNudge } from "@/components/GoalNudge";
import { SiteHeader } from "@/components/SiteHeader";
import { getExam } from "@/lib/content";
import type { Exam, ExamVersion } from "@/lib/content/types";
import { type Difficulty, difficultyLabel } from "@/lib/content/variant";
import { type AttemptSummary, listAttempts } from "@/lib/db/attempts";
import { getDb } from "@/lib/db/pool";
import { listGoals } from "@/lib/db/progress";

export type VersionScores = { best: number; last: number; maxScore: number } | null;

/** Best and last score of the submitted attempts at one version; null if none. */
export function versionScores(attempts: AttemptSummary[], versionId: string): VersionScores {
  const done = attempts
    .filter((a) => a.examId === versionId && a.submittedAt !== null && a.score !== null && a.maxScore !== null)
    .sort((a, b) => b.submittedAt! - a.submittedAt!);
  if (done.length === 0) return null;
  return { best: Math.max(...done.map((a) => a.score!)), last: done[0].score!, maxScore: done[0].maxScore! };
}

export async function VersionPage({ exam, userId }: { exam: Exam; userId: string }) {
  const db = getDb();
  const [attempts, goals] = await Promise.all([listAttempts(db, userId), listGoals(db, userId)]);
  const hasGoal = goals.some((g) => g.examId === exam.id);
  const versions = exam.versions ?? [];
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-2">
          <Link href="/exams" className="text-sm text-muted hover:underline">
            ← Practice exams
          </Link>
          <h1 className="text-2xl font-semibold">
            {exam.meta.title}
            {exam.meta.draft && <span className="ml-2 text-sm font-normal text-muted">(draft)</span>}
          </h1>
          <p className="max-w-prose text-sm text-muted">
            Pick a version. Each one is a whole exam with every question at that level. Medium 1 is the benchmark, the closest to
            the practice test. Every version counts towards your {exam.meta.title} readiness.
          </p>
        </div>
        <ul data-testid="versions" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {versions.map((v) => (
            <li key={v.name}>
              <VersionCard version={v} exam={getExam(v.id)} scores={versionScores(attempts, v.id)} />
            </li>
          ))}
        </ul>
      </main>
      {!hasGoal && <GoalNudge userId={userId} exams={[{ id: exam.id, title: exam.meta.title }]} />}
    </>
  );
}

const BADGE: Record<Difficulty, string> = {
  easy: "border-emerald-600/60 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300",
  medium: "border-line bg-background text-foreground/80",
  hard: "border-amber-600/60 bg-amber-500/10 text-amber-800 dark:text-amber-300",
};

/** The difficulty in words, with its colour as a second cue only. */
export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span data-testid="difficulty" data-difficulty={difficulty} className={`rounded border px-1.5 py-0.5 text-xs font-medium ${BADGE[difficulty]}`}>
      {difficultyLabel(difficulty)}
    </span>
  );
}

function VersionCard({ version, exam, scores }: { version: ExamVersion; exam: Exam | undefined; scores: VersionScores }) {
  const open = version.available && exam !== undefined;
  const questions = exam?.questions.length ?? 6;
  const points = exam ? exam.questions.reduce((sum, q) => sum + q.meta.points, 0) : 100;
  const minutes = exam?.meta.minutes ?? 60;
  const body = (
    <>
      <span className="flex flex-wrap items-center gap-2">
        <span className="mr-auto font-medium">{version.label}</span>
        {version.benchmark && (
          <span data-testid="benchmark" className="rounded border border-sky-600/60 px-1.5 py-0.5 text-xs font-medium text-sky-800 dark:text-sky-300">
            Benchmark
          </span>
        )}
        <DifficultyBadge difficulty={version.difficulty} />
      </span>
      <span className="text-sm text-muted">
        {questions} questions · {points} points · {minutes} minutes
      </span>
      <span data-testid="version-status" className="flex items-center justify-between gap-2 text-sm">
        {!open ? (
          <span className="font-medium text-muted">Coming soon</span>
        ) : scores ? (
          <span className="tabular-nums">
            Best {scores.best} / {scores.maxScore} · Last {scores.last} / {scores.maxScore}
          </span>
        ) : (
          <span className="text-muted">Not taken</span>
        )}
        {open && (
          <span aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600">
            →
          </span>
        )}
      </span>
    </>
  );
  const shape = "flex h-full flex-col gap-2 rounded border p-4";
  if (!open) {
    return (
      <div data-testid={`version-${version.name}`} data-available="false" aria-disabled="true" className={`${shape} border-dashed border-line opacity-70`}>
        {body}
      </div>
    );
  }
  return (
    <Link
      href={`/exams/${version.id}`}
      data-testid={`version-${version.name}`}
      data-available="true"
      className={`group ${shape} border-line bg-surface transition-colors hover:border-emerald-600 focus-visible:border-emerald-600 focus-visible:outline-none`}
    >
      {body}
    </Link>
  );
}
