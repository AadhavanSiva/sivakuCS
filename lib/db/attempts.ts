// Everything the site reads and writes about a student's attempts. Every
// function takes the signed-in user's id, from the session on the server
// (never from the browser), and every query is limited to that user's rows:
// one student can never read or change another's data, even by guessing an
// attempt id. `npm run test:accounts` checks this against a real Postgres.
//
// What the browser sends is checked against the exam's content: the
// question must belong to the exam, the files must be its editable files,
// and the test cases must be its cases. Points come from the content, not
// from the browser; only which cases passed is taken on trust (the Java
// runs in the student's browser, so that cannot be checked here).
import { getExam } from "../content";
import { variantOf } from "../content/variant";
import type { Exam } from "../content/types";
import type { Db, Queryable } from "./db";

/** The browser sent something malformed, or for an attempt that is not the user's. */
export class InvalidInput extends Error {}
/** The attempt was already submitted: its results no longer change. */
export class AttemptClosed extends Error {}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

const MAX_FILE_CHARS = 100_000;
const WEEK_MS = 7 * 24 * 60 * 60_000;

// ---- What the browser sends --------------------------------------------

/** An attempt as the browser knows it; the id is made in the browser when the attempt starts. */
export type AttemptInput = { id: string; examId: string; timed: boolean; startedAt: number };

/** Which of a question's cases passed, in tests.json order. */
export type OutcomeInput = { compiled: boolean; cases: { name: string; passed: boolean }[] };

/**
 * How the question went, from the browser (lib/attempt-storage.ts): active
 * time, Run and Test presses, and the active time at the first full pass.
 * Optional: a page loaded before V2 sends none.
 */
export type StatsInput = { activeMs: number; runs: number; tests: number; firstFullPassMs: number | null };

export type QuestionInput = { questionId: string; files: Record<string, string>; outcome: OutcomeInput; stats?: StatsInput };

export type CheckpointInput = { attempt: AttemptInput; question: QuestionInput };

export type SubmissionInput = { attempt: AttemptInput; automatic: boolean; questions: QuestionInput[] };

// ---- Checking it --------------------------------------------------------

function object(value: unknown, what: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new InvalidInput(`${what}: expected an object`);
  return value as Record<string, unknown>;
}

type Attempt = AttemptInput & { exam: Exam };

export function parseAttempt(value: unknown, now = Date.now()): Attempt {
  const input = object(value, "attempt");
  if (!isUuid(input.id)) throw new InvalidInput("attempt: id must be a UUID");
  const exam = typeof input.examId === "string" ? getExam(input.examId) : undefined;
  if (!exam) throw new InvalidInput("attempt: unknown exam");
  if (typeof input.timed !== "boolean") throw new InvalidInput("attempt: timed must be true or false");
  // The browser's clock: kept within the last week and never in the future.
  const startedAt =
    typeof input.startedAt === "number" && Number.isFinite(input.startedAt)
      ? Math.min(Math.max(input.startedAt, now - WEEK_MS), now)
      : now;
  return { id: input.id.toLowerCase(), examId: exam.id, timed: input.timed, startedAt, exam };
}

export type StoredCase = { name: string; points: number; passed: boolean };

export type StoredStats = { activeMs: number; runs: number; tests: number; firstFullPassMs: number | null };

export type ScoredQuestion = {
  questionId: string;
  /** The bank variant ("a", "b", "c"), from the question's id; null outside a bank. */
  variant: string | null;
  files: Record<string, string>;
  compiled: boolean;
  points: number;
  maxPoints: number;
  cases: StoredCase[];
  /** null when the browser sent none. */
  stats: StoredStats | null;
};

const MAX_PRESSES = 100_000;

const count = (value: unknown, max: number): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(Math.max(Math.round(value), 0), max) : 0;

/**
 * The browser's figures, taken on trust like the cases (they cannot be
 * checked) but kept plausible: active time is at most the time since the
 * attempt started, and a first pass is at most the active time.
 */
export function parseStats(value: unknown, maxActiveMs: number): StoredStats | null {
  if (value === undefined || value === null) return null;
  const input = object(value, "stats");
  const activeMs = count(input.activeMs, Math.max(0, Math.round(maxActiveMs)));
  const pass = input.firstFullPassMs;
  return {
    activeMs,
    runs: count(input.runs, MAX_PRESSES),
    tests: count(input.tests, MAX_PRESSES),
    firstFullPassMs: pass === null || pass === undefined ? null : count(pass, activeMs),
  };
}

/** Checks one question's files and outcome against the exam, and scores it from the content's points. */
export function scoreQuestion(exam: Exam, value: unknown, maxActiveMs = 0): ScoredQuestion {
  const input = object(value, "question");
  const question = exam.questions.find((q) => q.id === input.questionId);
  if (!question) throw new InvalidInput("question: not in this exam");

  const sent = object(input.files, "files");
  const editable = question.meta.editable;
  if (Object.keys(sent).some((name) => !editable.includes(name))) throw new InvalidInput("files: not an editable file");
  const files: Record<string, string> = {};
  for (const name of editable) {
    const text = sent[name];
    if (typeof text !== "string" || text.length > MAX_FILE_CHARS) throw new InvalidInput(`files: ${name} is missing or too long`);
    files[name] = text;
  }

  const outcome = object(input.outcome, "outcome");
  if (typeof outcome.compiled !== "boolean") throw new InvalidInput("outcome: compiled must be true or false");
  const compiled = outcome.compiled;
  const claimed = outcome.cases;
  const expected = question.tests.cases;
  if (!Array.isArray(claimed) || claimed.length !== expected.length) throw new InvalidInput("outcome: wrong number of cases");
  const cases = expected.map((testCase, i) => {
    const c = object(claimed[i], "case");
    if (c.name !== testCase.name || typeof c.passed !== "boolean") throw new InvalidInput("outcome: cases do not match the question");
    // Code that does not compile passes nothing.
    return { name: testCase.name, points: testCase.points, passed: compiled && c.passed };
  });

  return {
    questionId: question.id,
    variant: variantOf(question.id),
    files,
    compiled,
    points: cases.reduce((sum, c) => sum + (c.passed ? c.points : 0), 0),
    maxPoints: cases.reduce((sum, c) => sum + c.points, 0),
    cases,
    stats: parseStats(input.stats, maxActiveMs),
  };
}

/**
 * Scales active times down, in proportion, so together they are at most
 * limitMs (the attempt's elapsed time: only one question can be active at
 * once). First passes scale with them. Times that already fit are unchanged.
 */
export function fitActiveTimes(stats: (StoredStats | null)[], limitMs: number): (StoredStats | null)[] {
  const limit = Math.max(0, Math.floor(limitMs));
  const total = stats.reduce((sum, s) => sum + (s?.activeMs ?? 0), 0);
  if (total <= limit) return stats;
  const factor = limit / total;
  return stats.map((s) => {
    if (!s) return s;
    const activeMs = Math.floor(s.activeMs * factor);
    const firstFullPassMs = s.firstFullPassMs === null ? null : Math.min(Math.floor(s.firstFullPassMs * factor), activeMs);
    return { ...s, activeMs, firstFullPassMs };
  });
}

/** The most active time an attempt can have had: the time since it started, and a minute's slack for clocks. */
const maxActiveFor = (attempt: Attempt, now: number) => now - attempt.startedAt + 60_000;

export function parseCheckpoint(value: unknown, now = Date.now()) {
  const input = object(value, "checkpoint");
  const attempt = parseAttempt(input.attempt, now);
  return { attempt, question: scoreQuestion(attempt.exam, input.question, maxActiveFor(attempt, now)) };
}

export function parseSubmission(value: unknown, now = Date.now()) {
  const input = object(value, "submission");
  const attempt = parseAttempt(input.attempt, now);
  if (typeof input.automatic !== "boolean") throw new InvalidInput("submission: automatic must be true or false");
  if (!Array.isArray(input.questions)) throw new InvalidInput("submission: questions must be a list");
  const questions = input.questions.map((q) => scoreQuestion(attempt.exam, q, maxActiveFor(attempt, now)));
  const ids = new Set(questions.map((q) => q.questionId));
  if (ids.size !== questions.length || ids.size !== attempt.exam.questions.length) {
    throw new InvalidInput("submission: every question, once each");
  }
  return { attempt, automatic: input.automatic, questions };
}

// ---- Users --------------------------------------------------------------

/** What Google says about the account at sign-in. */
export type Profile = { name?: string | null; email?: string | null };

const PROFILE_MAX_CHARS = 320;
const profileText = (value: string | null | undefined) => (typeof value === "string" && value.trim() ? value.trim().slice(0, PROFILE_MAX_CHARS) : null);

/**
 * The user's id for a Google account id, adding the user on first sign-in.
 * Each sign-in also refreshes the name and email (V2: the site owner sees
 * them; the sign-in and privacy pages say so).
 */
export async function upsertUser(db: Queryable, googleSub: string, profile: Profile = {}): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into users (google_sub, name, email, last_seen_at) values ($1, $2, $3, now())
     on conflict (google_sub) do update set
       name = coalesce(excluded.name, users.name), email = coalesce(excluded.email, users.email),
       last_seen_at = now()
     returning id`,
    [googleSub, profileText(profile.name), profileText(profile.email)],
  );
  return rows[0].id;
}

/** How stale last_seen_at may get: it is written at most once in this time. */
export const LAST_SEEN_EVERY = "1 hour";

/**
 * A signed-in request: notes when the user was last seen, but writes only
 * when the stored time is over an hour old, so most requests change nothing.
 * Returns whether it wrote.
 */
export async function touchUser(db: Queryable, userId: string): Promise<boolean> {
  if (!isUuid(userId)) return false;
  const { rows } = await db.query<{ id: string }>(
    `update users set last_seen_at = now()
     where id = $1 and (last_seen_at is null or last_seen_at < now() - interval '${LAST_SEEN_EVERY}')
     returning id`,
    [userId],
  );
  return rows.length > 0;
}

/** Deletes the user and, through the foreign keys, all their attempts, results and code. */
export async function deleteUser(db: Queryable, userId: string): Promise<void> {
  await db.query(`delete from users where id = $1`, [userId]);
}

// ---- Writing attempts ---------------------------------------------------

/** Adds the attempt if it is new; does nothing if it exists (whoever's it is). */
async function insertAttempt(db: Queryable, userId: string, attempt: Attempt) {
  await db.query(
    `insert into attempts (id, user_id, exam_id, started_at, timed)
     values ($1, $2, $3, to_timestamp($4 / 1000.0), $5)
     on conflict (id) do nothing`,
    [attempt.id, userId, attempt.examId, attempt.startedAt, attempt.timed],
  );
}

/** The user's attempt, added if new and locked for this transaction; InvalidInput if it is someone else's. */
async function openAttempt(tx: Queryable, userId: string, attempt: Attempt) {
  await insertAttempt(tx, userId, attempt);
  const { rows } = await tx.query<{ submitted: boolean; score: number | null; max_score: number | null; elapsed_ms: number }>(
    `select submitted_at is not null as submitted, score, max_score,
       greatest(0, floor(extract(epoch from (now() - started_at)) * 1000))::float8 as elapsed_ms
     from attempts where id = $1 and user_id = $2 and exam_id = $3
     for update`,
    [attempt.id, userId, attempt.examId],
  );
  if (!rows[0]) throw new InvalidInput("attempt: not found");
  return rows[0];
}

/**
 * "Repeat" when the user was served this question (this variant of the
 * slot) in any earlier attempt, submitted or not; otherwise new to them
 * (design handoff 3.7: per variant, per student, forever). Served means: an
 * earlier attempt at the same exam, which with one variant per slot
 * (variant a) serves exactly these questions, or one with a result for
 * this question. When fresh exams serve other variants, the attempt's
 * served variants must be recorded and checked here instead.
 * Shared by writing (stored with the result) and reading.
 */
// New or repeat (handoff 3.7, refined in review): a repeat if an earlier
// attempt by the user served the question. It served it only if the question
// had activity there (active time, a Run or a Test), or the attempt stayed
// open at least 2 minutes (started_at to its last saved result or its
// submission), when it offered the question (the same exam, or a result for
// it). The same rule as servedIn in lib/stats/readiness.ts: keep them in step.
const REPEAT_SQL = (user: string, attempt: string, question: string) => `exists (
  select 1 from attempts earlier
  where earlier.user_id = ${user} and earlier.id <> ${attempt}
    and earlier.started_at < (select started_at from attempts where id = ${attempt})
    and (
      exists (select 1 from question_results er where er.attempt_id = earlier.id and er.question_id = ${question}
        and (er.active_ms > 0 or er.runs > 0 or er.tests > 0))
      or ((earlier.exam_id = (select exam_id from attempts where id = ${attempt})
          or exists (select 1 from question_results er where er.attempt_id = earlier.id and er.question_id = ${question}))
        and greatest(earlier.submitted_at, (select max(er.updated_at) from question_results er where er.attempt_id = earlier.id))
          >= earlier.started_at + interval '2 minutes')))`;

async function saveQuestion(tx: Queryable, userId: string, attempt: Attempt, q: ScoredQuestion) {
  const s = q.stats;
  // Stats only grow during an attempt; a sender without them (a page from
  // before V2) leaves the stored ones alone. Whether it is a repeat is
  // worked out again at each save (an earlier attempt may have been saved to since).
  await tx.query(
    `insert into question_results
       (attempt_id, question_id, points, max_points, compiled, cases, variant, repeat, active_ms, runs, tests, first_pass_ms)
     values ($1, $2, $3, $4, $5, $6::jsonb, $7, ${REPEAT_SQL("$12", "$1", "$2")}, $8, $9, $10, $11)
     on conflict (attempt_id, question_id) do update set
       points = excluded.points, max_points = excluded.max_points, compiled = excluded.compiled,
       cases = excluded.cases, updated_at = now(),
       variant = excluded.variant,
       repeat = excluded.repeat,
       active_ms = coalesce(excluded.active_ms, question_results.active_ms),
       runs = coalesce(excluded.runs, question_results.runs),
       tests = coalesce(excluded.tests, question_results.tests),
       first_pass_ms = coalesce(question_results.first_pass_ms, excluded.first_pass_ms)`,
    [
      attempt.id,
      q.questionId,
      q.points,
      q.maxPoints,
      q.compiled,
      JSON.stringify(q.cases),
      q.variant,
      s?.activeMs ?? null,
      s?.runs ?? null,
      s?.tests ?? null,
      s?.firstFullPassMs ?? null,
      userId,
    ],
  );
  // Only the latest code is kept: each Test or Submit overwrites it.
  await tx.query(
    `insert into submissions (user_id, exam_id, question_id, files, attempt_id)
     values ($1, $2, $3, $4::jsonb, $5)
     on conflict (user_id, exam_id, question_id) do update set
       files = excluded.files, attempt_id = excluded.attempt_id, submitted_at = now()`,
    [userId, attempt.examId, q.questionId, JSON.stringify(q.files), attempt.id],
  );
}

/** The timer question was answered: the attempt begins. */
export async function startAttempt(db: Queryable, userId: string, value: unknown): Promise<void> {
  await insertAttempt(db, userId, parseAttempt(value));
}

/** Test was pressed: the question's latest result and code. */
export async function saveCheckpoint(db: Db, userId: string, value: unknown) {
  const { attempt, question } = parseCheckpoint(value);
  return db.transaction(async (tx) => {
    const row = await openAttempt(tx, userId, attempt);
    if (row.submitted) throw new AttemptClosed("This attempt has been submitted.");
    // This question's time fits in what the attempt's other questions leave of its elapsed time.
    const others = await tx.query<{ ms: number }>(
      `select coalesce(sum(active_ms), 0)::float8 as ms from question_results where attempt_id = $1 and question_id <> $2`,
      [attempt.id, question.questionId],
    );
    const [stats] = fitActiveTimes([question.stats], row.elapsed_ms - others.rows[0].ms);
    await saveQuestion(tx, userId, attempt, { ...question, stats });
    return { points: question.points, maxPoints: question.maxPoints };
  });
}

/**
 * Submit: every question's result and code, and the attempt's score. Sending
 * the same submission again (a retry after a lost reply) changes nothing.
 */
export async function recordSubmission(db: Db, userId: string, value: unknown) {
  const { attempt, automatic, questions } = parseSubmission(value);
  return db.transaction(async (tx) => {
    const row = await openAttempt(tx, userId, attempt);
    if (row.submitted) return { score: row.score ?? 0, maxScore: row.max_score ?? 0 };
    // Together, at most the time from the start to now (Submit).
    const fitted = fitActiveTimes(questions.map((q) => q.stats), row.elapsed_ms);
    for (const [i, q] of questions.entries()) await saveQuestion(tx, userId, attempt, { ...q, stats: fitted[i] });
    const score = questions.reduce((sum, q) => sum + q.points, 0);
    const maxScore = questions.reduce((sum, q) => sum + q.maxPoints, 0);
    await tx.query(
      `update attempts set submitted_at = now(), automatic = $3, score = $4, max_score = $5
       where id = $1 and user_id = $2`,
      [attempt.id, userId, automatic, score, maxScore],
    );
    return { score, maxScore };
  });
}

// ---- Reading them back --------------------------------------------------

export type AttemptSummary = {
  id: string;
  examId: string;
  startedAt: number;
  /** null while the attempt is in progress. */
  submittedAt: number | null;
  timed: boolean;
  automatic: boolean;
  score: number | null;
  maxScore: number | null;
};

type AttemptRow = {
  id: string;
  exam_id: string;
  started_at: Date;
  submitted_at: Date | null;
  timed: boolean;
  automatic: boolean;
  score: number | null;
  max_score: number | null;
};

const ATTEMPT_COLUMNS = "id, exam_id, started_at, submitted_at, timed, automatic, score, max_score";

function summary(row: AttemptRow): AttemptSummary {
  return {
    id: row.id,
    examId: row.exam_id,
    startedAt: row.started_at.getTime(),
    submittedAt: row.submitted_at?.getTime() ?? null,
    timed: row.timed,
    automatic: row.automatic,
    score: row.score,
    maxScore: row.max_score,
  };
}

/** The user's attempts, newest first. */
export async function listAttempts(db: Queryable, userId: string, limit = 200): Promise<AttemptSummary[]> {
  const { rows } = await db.query<AttemptRow>(
    `select ${ATTEMPT_COLUMNS} from attempts where user_id = $1 order by started_at desc limit $2`,
    [userId, limit],
  );
  return rows.map(summary);
}

export type QuestionResultRow = {
  questionId: string;
  points: number;
  maxPoints: number;
  compiled: boolean;
  cases: StoredCase[];
  variant: string | null;
  /** Whether the user had submitted this question in an earlier attempt. */
  repeat: boolean;
  /** null for results saved before V2, which recorded no time. */
  stats: StoredStats | null;
};

export type LastCode = { questionId: string; files: Record<string, string>; attemptId: string | null; submittedAt: number };

export type AttemptDetail = {
  attempt: AttemptSummary;
  /** The user's last attempt at the same exam submitted before this one; null if none. */
  previous: { id: string; score: number; maxScore: number } | null;
  results: QuestionResultRow[];
  /** The user's last code for each question of the exam, from whichever attempt sent it last. */
  lastCode: LastCode[];
};

/** One of the user's attempts with its results; null if there is no such attempt of theirs. */
export async function getAttemptDetail(db: Queryable, userId: string, attemptId: string): Promise<AttemptDetail | null> {
  if (!isUuid(attemptId)) return null;
  const found = await db.query<AttemptRow>(`select ${ATTEMPT_COLUMNS} from attempts where id = $1 and user_id = $2`, [
    attemptId,
    userId,
  ]);
  if (!found.rows[0]) return null;
  const attempt = summary(found.rows[0]);

  const results = await db.query<{
    question_id: string;
    points: number;
    max_points: number;
    compiled: boolean;
    cases: StoredCase[];
    variant: string | null;
    repeat: boolean;
    active_ms: number | null;
    runs: number | null;
    tests: number | null;
    first_pass_ms: number | null;
  }>(
    `select r.question_id, r.points, r.max_points, r.compiled, r.cases, r.variant,
       -- Worked out afresh, not read from r.repeat: rows saved under earlier rules may differ.
       ${REPEAT_SQL("$2", "$1", "r.question_id")} as repeat,
       r.active_ms, r.runs, r.tests, r.first_pass_ms
     from question_results r join attempts a on a.id = r.attempt_id
     where a.id = $1 and a.user_id = $2`,
    [attemptId, userId],
  );
  // Compared with the last one submitted before this attempt was (or, unsubmitted, before now).
  const previous = await db.query<{ id: string; score: number; max_score: number }>(
    `select id, score, max_score from attempts
     where user_id = $1 and exam_id = $2 and id <> $3 and submitted_at is not null and score is not null
       and submitted_at < coalesce((select submitted_at from attempts where id = $3), now())
     order by submitted_at desc limit 1`,
    [userId, attempt.examId, attemptId],
  );
  const code = await db.query<{ question_id: string; files: Record<string, string>; attempt_id: string | null; submitted_at: Date }>(
    `select question_id, files, attempt_id, submitted_at from submissions where user_id = $1 and exam_id = $2`,
    [userId, attempt.examId],
  );
  return {
    attempt,
    previous: previous.rows[0] ? { id: previous.rows[0].id, score: previous.rows[0].score, maxScore: previous.rows[0].max_score } : null,
    results: results.rows.map((r) => ({
      questionId: r.question_id,
      points: r.points,
      maxPoints: r.max_points,
      compiled: r.compiled,
      cases: r.cases,
      variant: r.variant,
      repeat: r.repeat,
      stats:
        r.active_ms === null
          ? null
          : { activeMs: r.active_ms, runs: r.runs ?? 0, tests: r.tests ?? 0, firstFullPassMs: r.first_pass_ms },
    })),
    lastCode: code.rows.map((r) => ({
      questionId: r.question_id,
      files: r.files,
      attemptId: r.attempt_id,
      submittedAt: r.submitted_at.getTime(),
    })),
  };
}
