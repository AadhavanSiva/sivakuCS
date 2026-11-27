"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { LocalTime } from "@/components/LocalTime";
import { Testcases } from "@/components/Testcases";
import { DIALOG_DANGER, DIALOG_SECONDARY, Dialog } from "@/components/workspace/Dialog";
import { clearAttempt } from "@/lib/attempt-storage";
import { accuracyPercent, budgetMs, formatBudget, formatChange, formatDuration, paceOf, totalActiveMs } from "@/lib/report/pace";
import { NO_FILTER, type ReportData, type ReportFilter, type ReportQuestion, filterQuestions, reportTopics } from "@/lib/report/report";
import { PaceChart } from "./PaceChart";

export type CodeView = { files: Record<string, string>; fromThisAttempt: boolean; submittedAt: number };

type Props = {
  report: ReportData;
  userId: string;
  /** The small label above the exam's title. */
  kicker: string;
  /** Test ids, which differ between the results page and My attempts. */
  testids: { total: string; when: string; row: string };
  /** Under the total: whether it is saved to the account (results page). */
  notice?: React.ReactNode;
  /** My attempts: each question's last submitted code, shown when its row opens. */
  lastCode?: Record<string, CodeView | null>;
  /** Where "Review your code" goes: the exam's workspace, or (My attempts) open every question here. */
  review: { href: string } | "open-all";
};

/**
 * After an attempt (V2 plan, section 6): the total and how it compares with
 * the last attempt, accuracy and active time, pace against each question's
 * budget, then every question with filters, each opening to its test cases.
 * Shared by the results page and My attempts.
 */
export function ScoreReport({ report, userId, kicker, testids, notice, lastCode, review }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<ReportFilter>(NO_FILTER);
  const [confirmingRestart, setConfirmingRestart] = useState(false);
  const list = useRef<HTMLElement>(null);

  const { questions } = report;
  const submitted = report.submittedAt !== null && report.score !== null && report.maxScore !== null;
  const shown = useMemo(() => filterQuestions(questions, filter), [questions, filter]);
  const topics = useMemo(() => reportTopics(questions), [questions]);
  const activeMs = totalActiveMs(questions.map((q) => q.activeMs));
  const timeRecorded = activeMs !== null;
  /** Recorded, but nothing at all: an attempt submitted without working on any question. */
  const noTimeSpent = activeMs === 0;
  // A change only once there is an earlier submitted attempt to compare with (never "+0" for a first one).
  const showChange = submitted && report.previous != null;
  const seenKnown = questions.some((q) => q.repeat !== null);

  function openAll() {
    setFilter(NO_FILTER);
    setOpen(Object.fromEntries(questions.map((q) => [q.id, true])));
    requestAnimationFrame(() => list.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div data-testid="score-report" className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-neutral-400">{kicker}</p>
        <h1 className="text-2xl font-semibold text-neutral-100">{report.examTitle}</h1>
      </header>

      <section className="flex flex-col gap-1">
        <p data-testid={testids.total} className="text-4xl font-semibold tabular-nums text-neutral-100">
          {submitted ? `${report.score} / ${report.maxScore} points` : "Not submitted"}
        </p>
        <p data-testid={testids.when} className="text-sm text-neutral-400">
          {report.submittedAt !== null ? (
            <>
              Submitted <LocalTime ms={report.submittedAt} />
            </>
          ) : (
            <>
              Started <LocalTime ms={report.startedAt} />
            </>
          )}
          {report.timed ? " · timed" : " · untimed"}
          {report.automatic && " · submitted automatically when time ran out"}
        </p>
        {!submitted && <p className="text-sm text-neutral-400">The points below are from the last Test of each question.</p>}
        {notice}
      </section>

      <dl className={`grid grid-cols-2 gap-3 ${showChange ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
        {showChange && (
          <Stat label="Since last attempt" testid="report-change">
            {formatChange(report.score! - report.previous!.score)}
          </Stat>
        )}
        <Stat label="Accuracy" testid="report-accuracy">
          {submitted ? `${accuracyPercent(report.score!, report.maxScore!) ?? 0}%` : "—"}
        </Stat>
        <Stat label="Active time" testid="report-active-time">
          {timeRecorded && !noTimeSpent ? (
            formatDuration(activeMs)
          ) : (
            <span className="text-base font-normal text-neutral-400">{noTimeSpent ? "None" : "Not recorded"}</span>
          )}
        </Stat>
        <Stat label="Mode" testid="report-mode">
          {report.timed ? "Timed" : "Untimed"}
        </Stat>
      </dl>

      <section aria-labelledby="pace-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="pace-heading" className="text-base font-semibold text-neutral-100">
            Pace
          </h2>
          <p className="text-xs text-neutral-500">Active time against each question&apos;s budget: its points × 0.6 minutes.</p>
        </div>
        {noTimeSpent ? (
          <p data-testid="no-time-spent" className="rounded border border-[#3c3c3c] bg-[#252526] px-4 py-3 text-sm text-neutral-400">
            No time recorded on any question in this attempt.
          </p>
        ) : timeRecorded ? (
          <PaceChart questions={questions} />
        ) : (
          <p data-testid="time-not-recorded" className="rounded border border-[#3c3c3c] bg-[#252526] px-4 py-3 text-sm text-neutral-400">
            Time not recorded: this attempt is from before sivakuCS kept track of time. Scores are below.
          </p>
        )}
      </section>

      <section ref={list} aria-labelledby="questions-heading" className="flex scroll-mt-4 flex-col gap-3">
        <h2 id="questions-heading" className="text-base font-semibold text-neutral-100">
          Questions
        </h2>
        <Filters filter={filter} onChange={setFilter} topics={topics} timeRecorded={timeRecorded} seenKnown={seenKnown} />
        <p data-testid="filter-count" className="text-xs text-neutral-500" aria-live="polite">
          {shown.length === questions.length ? `All ${questions.length} questions` : `${shown.length} of ${questions.length} questions`}
        </p>
        <div className="overflow-hidden rounded border border-[#3c3c3c] bg-[#1f1f1f]">
          {shown.length === 0 && <p className="px-5 py-4 text-sm text-neutral-400">No questions match these filters.</p>}
          {shown.map((q) => (
            <QuestionRow
              key={q.id}
              q={q}
              testid={`${testids.row}${q.number}`}
              open={open[q.id] ?? false}
              onToggle={() => setOpen({ ...open, [q.id]: !(open[q.id] ?? false) })}
              code={lastCode ? (lastCode[q.id] ?? null) : undefined}
            />
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3 text-sm">
        {review === "open-all" ? (
          <button
            type="button"
            data-testid="review-code"
            onClick={openAll}
            className="rounded bg-emerald-600 px-4 py-1.5 font-medium text-white hover:bg-emerald-500"
          >
            Review your code
          </button>
        ) : (
          <Link href={review.href} data-testid="review-code" className="rounded bg-emerald-600 px-4 py-1.5 font-medium text-white hover:bg-emerald-500">
            Review your code
          </Link>
        )}
        {/* TODO(V2 Part C): "Practise missed topics", starting a fresh exam weighted to the missed topics, once fresh exams exist. */}
        <button
          type="button"
          data-testid="results-new-attempt"
          className="rounded border border-[#4a4a4a] px-4 py-1.5 hover:bg-[#2d2d2d]"
          onClick={() => setConfirmingRestart(true)}
        >
          Start a new attempt
        </button>
        <Link href="/exams" className="rounded px-4 py-1.5 text-neutral-400 hover:text-neutral-200">
          All exams
        </Link>
      </div>

      {confirmingRestart && (
        <Dialog
          title="Start a new attempt?"
          testid="restart-confirm"
          onDismiss={() => setConfirmingRestart(false)}
          actions={
            <>
              <button type="button" className={DIALOG_SECONDARY} onClick={() => setConfirmingRestart(false)}>
                Cancel
              </button>
              <button
                type="button"
                data-testid="restart-confirm-yes"
                className={DIALOG_DANGER}
                onClick={() => {
                  clearAttempt({ userId, examId: report.examId });
                  // Closed first: Next.js keeps this page alive, and would show it again with the dialog open.
                  setConfirmingRestart(false);
                  router.push(`/exams/${report.examId}#0`);
                }}
              >
                Start again
              </button>
            </>
          }
        >
          <p>
            You start this exam again from the beginning, with empty files. This attempt stays in My attempts; an
            unsubmitted attempt open in this browser is replaced.
          </p>
        </Dialog>
      )}
    </div>
  );
}

function Stat({ label, testid, children }: { label: string; testid: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded border border-[#3c3c3c] bg-[#252526] px-4 py-3">
      <dt className="text-xs text-neutral-400">{label}</dt>
      <dd data-testid={testid} className="text-xl font-semibold tabular-nums text-neutral-100">
        {children}
      </dd>
    </div>
  );
}

const CHIP = "rounded border px-2 py-0.5 text-xs";
const chip = (on: boolean) =>
  `${CHIP} ${on ? "border-emerald-600 bg-emerald-600/20 text-neutral-100" : "border-[#4a4a4a] text-neutral-300 hover:bg-[#2d2d2d]"}`;

function Filters(props: {
  filter: ReportFilter;
  onChange: (f: ReportFilter) => void;
  topics: string[];
  timeRecorded: boolean;
  seenKnown: boolean;
}) {
  const { filter, onChange, topics, timeRecorded, seenKnown } = props;
  return (
    <div data-testid="report-filters" className="flex flex-col gap-2 text-sm">
      {topics.length > 0 && (
        <div role="group" aria-label="Topic" className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-neutral-500">Topic</span>
          <button type="button" aria-pressed={filter.topic === null} className={chip(filter.topic === null)} onClick={() => onChange({ ...filter, topic: null })}>
            All
          </button>
          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              data-testid="filter-topic"
              aria-pressed={filter.topic === topic}
              className={chip(filter.topic === topic)}
              onClick={() => onChange({ ...filter, topic: filter.topic === topic ? null : topic })}
            >
              {topic}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-neutral-500">Show</span>
        <button type="button" data-testid="filter-missed" aria-pressed={filter.missed} className={chip(filter.missed)} onClick={() => onChange({ ...filter, missed: !filter.missed })}>
          Missed
        </button>
        <button
          type="button"
          data-testid="filter-over-budget"
          aria-pressed={filter.overBudget}
          disabled={!timeRecorded}
          title={timeRecorded ? undefined : "Time was not recorded for this attempt"}
          className={`${chip(filter.overBudget)} disabled:cursor-not-allowed disabled:opacity-40`}
          onClick={() => onChange({ ...filter, overBudget: !filter.overBudget })}
        >
          Over budget
        </button>
        <span className="mx-1 h-4 w-px bg-[#3c3c3c]" aria-hidden />
        {(["all", "new", "repeat"] as const).map((seen) => (
          <button
            key={seen}
            type="button"
            data-testid={`filter-seen-${seen}`}
            aria-pressed={filter.seen === seen}
            disabled={seen !== "all" && !seenKnown}
            className={`${chip(filter.seen === seen)} disabled:cursor-not-allowed disabled:opacity-40`}
            onClick={() => onChange({ ...filter, seen })}
          >
            {seen === "all" ? "New and repeat" : seen === "new" ? "New" : "Repeat"}
          </button>
        ))}
      </div>
    </div>
  );
}

function QuestionRow({ q, testid, open, onToggle, code }: { q: ReportQuestion; testid: string; open: boolean; onToggle: () => void; code?: CodeView | null }) {
  const pace = paceOf(q.activeMs, q.maxPoints);
  const failed = q.result ? q.result.cases.filter((c) => !c.passed).map((c) => c.name) : [];
  return (
    <section
      data-testid={testid}
      data-pace={pace}
      data-repeat={q.repeat === null ? undefined : q.repeat}
      className="border-b border-[#3c3c3c] last:border-b-0"
    >
      <h3>
        <button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full flex-col gap-1.5 px-5 py-3 text-left hover:bg-white/5">
          <span className="flex w-full items-center gap-2 text-sm font-semibold text-neutral-200">
            <span aria-hidden="true" className="w-3 text-neutral-500">
              {open ? "▾" : "▸"}
            </span>
            <span className="min-w-0 flex-1 truncate">
              Q{q.number}: {q.title}
            </span>
            <span
              data-testid="question-points"
              title={q.result ? undefined : "Not tested"}
              className="font-mono text-[13px] tabular-nums text-neutral-300"
            >
              {q.result ? `${q.result.score} / ${q.result.maxScore}` : "—"}
            </span>
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-5 text-xs font-normal text-neutral-400">
            {q.topics.length > 0 && (
              <span className="flex flex-wrap gap-1">
                {q.topics.map((topic) => (
                  <span key={topic} data-testid="question-topic" className="rounded border border-[#3c3c3c] bg-[#252526] px-1.5 py-px text-[11px] text-neutral-300">
                    {topic}
                  </span>
                ))}
              </span>
            )}
            <span data-testid="question-time" className="font-mono tabular-nums">
              {q.activeMs === null ? (
                <span className="font-sans">time not recorded</span>
              ) : q.activeMs === 0 ? (
                <span className="font-sans">No time recorded</span>
              ) : (
                <>
                  {formatDuration(q.activeMs)} / {formatBudget(budgetMs(q.maxPoints))}
                  {pace === "over" && <span className="ml-1 font-sans text-neutral-200">· over budget</span>}
                  {pace === "far-over" && <span className="ml-1 font-sans font-semibold text-rose-300">· over 2× budget</span>}
                </>
              )}
            </span>
            {q.repeat !== null && <span data-testid="question-seen">{q.repeat ? "Repeat" : "New"}</span>}
            {failed.length > 0 && (
              <span data-testid="question-failed" className="min-w-0 truncate">
                <span aria-hidden className="text-rose-500">
                  ✗{" "}
                </span>
                {failed.length} failed: {failed.slice(0, 3).join(", ")}
                {failed.length > 3 && `, +${failed.length - 3} more`}
              </span>
            )}
          </span>
        </button>
      </h3>
      {open && (
        <div className="flex flex-col gap-4 px-5 pb-5">
          {q.result ? <Testcases result={q.result} /> : <p className="text-sm text-neutral-400">Not tested or submitted in this attempt.</p>}
          {q.runs !== null && (
            <p data-testid="question-presses" className="text-xs text-neutral-500">
              Run pressed {q.runs} {q.runs === 1 ? "time" : "times"} · Test pressed {q.tests} {q.tests === 1 ? "time" : "times"}
              {q.firstFullPassMs !== null && ` · every test passed after ${formatDuration(q.firstFullPassMs)} of active time`}
            </p>
          )}
          {code !== undefined && <LastCode code={code} />}
        </div>
      )}
    </section>
  );
}

function LastCode({ code }: { code: CodeView | null }) {
  return (
    <section data-testid="last-code" className="flex flex-col gap-2">
      <h4 className="text-sm font-semibold text-neutral-300">Last submitted code</h4>
      {code ? (
        <>
          <p className="text-xs text-neutral-500">
            {code.fromThisAttempt ? "From this attempt" : "From a later attempt"}, sent <LocalTime ms={code.submittedAt} />. Only
            your latest code for each question is kept.
          </p>
          {Object.entries(code.files).map(([name, text]) => (
            <div key={name}>
              <p className="font-mono text-[12px] text-neutral-400">{name}</p>
              <pre
                data-testid="code-file"
                data-name={name}
                className="max-h-96 overflow-auto rounded border border-neutral-500/30 bg-black/30 p-3 font-mono text-[12px] leading-relaxed"
              >
                {text || "(empty)"}
              </pre>
            </div>
          ))}
        </>
      ) : (
        <p className="text-xs text-neutral-500">No code submitted for this question yet.</p>
      )}
    </section>
  );
}
