"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ScoreReport } from "@/components/report/ScoreReport";
import { attemptInput, submissionInput } from "@/lib/account-payload";
import { attemptReportAction, recordSubmissionAction } from "@/lib/actions/attempts";
import { type AttemptState, loadAttempt, saveAttempt } from "@/lib/attempt-storage";
import type { Exam } from "@/lib/content/types";
import { type ReportData, reportFromBrowser, withBrowserResults } from "@/lib/report/report";

/**
 * After Submit: the score report for the attempt just submitted, read from
 * the account (so it compares with earlier attempts). This browser adds
 * the full results, which keep a failed sample's reason; and if the
 * submission has not reached the account yet, the report is this
 * browser's own until "Try again" saves it.
 */
export function Results({ exam, userId }: { exam: Exam; userId: string }) {
  const which = useMemo(() => ({ userId, examId: exam.id }), [userId, exam.id]);
  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [account, setAccount] = useState<ReportData | null>(null);
  /** The readiness meter for this exam before and after this attempt. */
  const [readiness, setReadiness] = useState<{ before: number; after: number } | null>(null);
  /** The account could not be read: the browser's report stands in. */
  const [accountFailed, setAccountFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const readAccount = useCallback(async (attemptId: string) => {
    const result = await attemptReportAction(attemptId).catch(() => null);
    if (result?.ok && result.report) {
      setAccount(result.report);
      setReadiness(result.readiness);
    } else setAccountFailed(true);
  }, []);

  useEffect(() => {
    const saved = loadAttempt(which);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage after mount
    setAttempt(saved);
    if (saved.submission?.saved !== false && saved.submission) void readAccount(saved.id);
  }, [which, readAccount]);

  /** Saves a submission that did not reach the account when it was made. */
  async function saveToAccount() {
    const info = attempt && attemptInput(exam.id, attempt);
    if (!attempt?.submission || !info) return;
    setSaving(true);
    setSaveError(null);
    const result = await recordSubmissionAction(submissionInput(info, attempt.submission, attempt.stats)).catch(() => null);
    setSaving(false);
    if (result?.ok) {
      const next = { ...attempt, submission: { ...attempt.submission, saved: true } };
      saveAttempt(which, next);
      setAttempt(next);
      void readAccount(next.id);
    } else {
      setSaveError(result && !result.ok ? result.error : "The server could not be reached.");
    }
  }

  const busy = <main data-theme="exam" className="flex-1 bg-[#1e1e1e]" aria-busy="true" />;
  if (!attempt) return busy;

  const submission = attempt.submission;
  if (!submission) {
    return (
      <main data-theme="exam" className="flex-1 overflow-y-auto bg-[#1e1e1e] text-neutral-200">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
          <header>
            <p className="text-sm text-neutral-400">Results</p>
            <h1 className="text-2xl font-semibold text-neutral-100">{exam.meta.title}</h1>
          </header>
          <p data-testid="not-submitted">
            This exam has not been submitted yet.{" "}
            <Link href={`/exams/${exam.id}`} className="underline">
              Back to the exam
            </Link>
          </p>
        </div>
      </main>
    );
  }

  const unsaved = submission.saved === false;
  const fromBrowser = unsaved || accountFailed;
  const report = fromBrowser ? reportFromBrowser(exam, attempt) : account && withBrowserResults(account, attempt);
  if (!report) return busy;

  const notice = unsaved ? (
    <p data-testid="results-unsaved" className="mt-2 text-sm text-amber-300">
      Not saved to your account yet{saveError ? `: ${saveError}` : "."}{" "}
      <button type="button" className="underline disabled:opacity-50" disabled={saving} onClick={() => void saveToAccount()}>
        {saving ? "Saving…" : "Try again"}
      </button>
    </p>
  ) : (
    <p data-testid="results-saved" className="text-sm text-neutral-400">
      Saved to{" "}
      <Link href="/attempts" className="underline">
        My attempts
      </Link>
      .{accountFailed && " The comparison with earlier attempts could not be loaded just now."}
    </p>
  );

  return (
    <main data-theme="exam" className="flex-1 overflow-y-auto bg-[#1e1e1e] text-neutral-200">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <ScoreReport
          report={report}
          userId={userId}
          kicker="Results"
          testids={{ total: "results-total", when: "results-when", row: "result-q" }}
          notice={notice}
          readiness={fromBrowser ? null : readiness}
          review={{ href: `/exams/${exam.id}#1` }}
        />
      </div>
    </main>
  );
}
