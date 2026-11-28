// npm run test:accounts: the account data layer (lib/db/attempts.ts)
// against a real Postgres (in memory) through the site's own driver. Above
// all, Milestone 4's check: two accounts cannot see or change each other's
// data, even by sending the other's attempt id. Also: points come from the
// content not the browser, only the latest code is kept, a retried Submit
// changes nothing, and deleting an account deletes everything in it.
// V2: names and emails, per-question time summaries (clamped, never
// shrinking), new or repeat, the comparison with the last attempt, and an
// in-place upgrade of a V1 database that keeps its rows.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { after, before, test } from "node:test";
import { Pool } from "pg";
import { getExam } from "../lib/content";
import type { Exam } from "../lib/content/types";
import type { Question } from "../lib/grading/types";
import {
  AttemptClosed,
  InvalidInput,
  deleteUser,
  fitActiveTimes,
  getAttemptDetail,
  listAttempts,
  recordSubmission,
  saveCheckpoint,
  startAttempt,
  touchUser,
  upsertUser,
} from "../lib/db/attempts";
import { type Db, poolDb } from "../lib/db/db";
import { startTestPostgres } from "./lib/test-postgres";

const exam = getExam("cs180/samples") as Exam;
const bank = getExam("cs180/midterm-1") as Exam;
const [q1, q2] = exam.questions;

let pool: Pool;
let db: Db;
let stopPostgres: () => Promise<void>;

async function freePort(): Promise<number> {
  return new Promise((resolve) => {
    const server = createServer().listen(0, "127.0.0.1", () => {
      const { port } = server.address() as { port: number };
      server.close(() => resolve(port));
    });
  });
}

before(async () => {
  const postgres = await startTestPostgres(await freePort());
  stopPostgres = postgres.stop;
  pool = new Pool({ connectionString: postgres.url, max: 1 });
  db = poolDb(pool);
});

after(async () => {
  await pool.end();
  await stopPostgres();
});

const uuid = () => crypto.randomUUID();
const attemptOf = (id: string, timed = false) => ({ id, examId: exam.id, timed, startedAt: Date.now() - 60_000 });

/** A question's files and outcome as the browser sends them: every case passing, or failing. */
function sent(question: Question, passing: boolean, code = "void main() {}", compiled = true) {
  return {
    questionId: question.id,
    files: Object.fromEntries(question.meta.editable.map((name) => [name, code])),
    outcome: { compiled, cases: question.tests.cases.map((c) => ({ name: c.name, passed: passing })) },
  };
}

const allQuestions = (passingIds: string[] = []) => exam.questions.map((q) => sent(q, passingIds.includes(q.id), `// ${q.id}`));
const count = async (sql: string, values: unknown[]) => Number((await db.query<{ n: string }>(sql, values)).rows[0].n);

test("a Google account maps to one user, and different accounts to different users", async () => {
  const a = await upsertUser(db, "google-sub-1");
  assert.equal(await upsertUser(db, "google-sub-1"), a);
  assert.notEqual(await upsertUser(db, "google-sub-2"), a);
});

test("two accounts cannot see or change each other's attempts, results or code", async () => {
  const alice = await upsertUser(db, "alice");
  const bob = await upsertUser(db, "bob");
  const aliceAttempt = uuid();

  await startAttempt(db, alice, attemptOf(aliceAttempt));
  await saveCheckpoint(db, alice, { attempt: attemptOf(aliceAttempt), question: sent(q1, true, "alice's secret code") });

  // Bob sees nothing of Alice's, even with her attempt id.
  assert.deepEqual(await listAttempts(db, bob), []);
  assert.equal(await getAttemptDetail(db, bob, aliceAttempt), null);

  // Bob cannot write into Alice's attempt, by Test or by Submit.
  await assert.rejects(
    saveCheckpoint(db, bob, { attempt: attemptOf(aliceAttempt), question: sent(q1, false, "bob's code") }),
    InvalidInput,
  );
  await assert.rejects(
    recordSubmission(db, bob, { attempt: attemptOf(aliceAttempt), automatic: false, questions: allQuestions() }),
    InvalidInput,
  );

  // Alice's data is untouched; Bob's attempt list is still empty.
  const detail = await getAttemptDetail(db, alice, aliceAttempt);
  assert.ok(detail);
  assert.equal(detail.attempt.submittedAt, null);
  assert.equal(detail.results.find((r) => r.questionId === q1.id)?.points, q1.meta.points);
  assert.equal(detail.lastCode.find((c) => c.questionId === q1.id)?.files["Main.java"], "alice's secret code");
  assert.deepEqual(await listAttempts(db, bob), []);

  // Bob's own code for the same question is his alone, and Alice's view does not show it.
  const bobAttempt = uuid();
  await saveCheckpoint(db, bob, { attempt: attemptOf(bobAttempt), question: sent(q1, false, "bob's code") });
  const aliceAgain = await getAttemptDetail(db, alice, aliceAttempt);
  assert.deepEqual(aliceAgain?.lastCode.map((c) => c.files["Main.java"]), ["alice's secret code"]);
  const bobDetail = await getAttemptDetail(db, bob, bobAttempt);
  assert.deepEqual(bobDetail?.lastCode.map((c) => c.files["Main.java"]), ["bob's code"]);
  assert.deepEqual((await listAttempts(db, alice)).map((a) => a.id), [aliceAttempt]);
});

test("points come from the content, not from the browser", async () => {
  const user = await upsertUser(db, "scorer");
  const id = uuid();
  const questions = allQuestions([q1.id]);
  // Claimed points are ignored; a question that did not compile passes nothing.
  (questions[0] as Record<string, unknown>).points = 999;
  questions[1] = sent(q2, true, "x", false);
  const result = await recordSubmission(db, user, { attempt: attemptOf(id, true), automatic: true, questions });
  assert.deepEqual(result, { score: q1.meta.points, maxScore: exam.questions.reduce((s, q) => s + q.meta.points, 0) });
  const [summary] = await listAttempts(db, user);
  assert.equal(summary.score, q1.meta.points);
  assert.equal(summary.timed, true);
  assert.equal(summary.automatic, true);
});

test("what the browser sends is checked against the exam", async () => {
  const user = await upsertUser(db, "checker");
  const attempt = attemptOf(uuid());
  const bad: [string, unknown][] = [
    ["an attempt id that is not a UUID", { attempt: { ...attempt, id: "abc" }, question: sent(q1, true) }],
    ["an unknown exam", { attempt: { ...attempt, examId: "cs180/nope" }, question: sent(q1, true) }],
    ["a file the question does not have", { attempt, question: { ...sent(q1, true), files: { "Main.java": "", "Evil.java": "" } } }],
    ["a file that is too long", { attempt, question: sent(q1, true, "x".repeat(100_001)) }],
    ["cases that are not the question's", { attempt, question: { ...sent(q1, true), outcome: { compiled: true, cases: [{ name: "Case 1", passed: true }] } } }],
  ];
  for (const [what, input] of bad) {
    await assert.rejects(saveCheckpoint(db, user, input), InvalidInput, what);
  }
  await assert.rejects(
    recordSubmission(db, user, { attempt, automatic: false, questions: allQuestions().slice(1) }),
    InvalidInput,
    "a submission missing a question",
  );
  assert.deepEqual(await listAttempts(db, user), []);
});

test("only the latest code is kept per question, and a submitted attempt is final", async () => {
  const user = await upsertUser(db, "reviser");
  const first = uuid();
  await saveCheckpoint(db, user, { attempt: attemptOf(first), question: sent(q1, false, "version 1") });
  await saveCheckpoint(db, user, { attempt: attemptOf(first), question: sent(q1, true, "version 2") });
  const submitted = await recordSubmission(db, user, { attempt: attemptOf(first), automatic: false, questions: allQuestions() });
  assert.equal(submitted.score, 0);

  // A retried Submit, or a late Test, changes nothing.
  assert.deepEqual(
    await recordSubmission(db, user, { attempt: attemptOf(first), automatic: false, questions: allQuestions([q1.id]) }),
    submitted,
  );
  await assert.rejects(saveCheckpoint(db, user, { attempt: attemptOf(first), question: sent(q1, true) }), AttemptClosed);

  // A later attempt's Test replaces the code; there is one row per question.
  const second = uuid();
  await saveCheckpoint(db, user, { attempt: attemptOf(second), question: sent(q1, true, "version 3") });
  assert.equal(await count(`select count(*) as n from submissions where user_id = $1`, [user]), exam.questions.length);
  const firstDetail = await getAttemptDetail(db, user, first);
  const code = firstDetail?.lastCode.find((c) => c.questionId === q1.id);
  assert.equal(code?.files["Main.java"], "version 3");
  assert.equal(code?.attemptId, second);
  // The first attempt's own result for Q1 is still its submitted one.
  assert.equal(firstDetail?.results.find((r) => r.questionId === q1.id)?.points, 0);
});

test("deleting an account deletes its attempts, results and code, and nobody else's", async () => {
  const leaving = await upsertUser(db, "leaving");
  const staying = await upsertUser(db, "staying");
  for (const user of [leaving, staying]) {
    await recordSubmission(db, user, { attempt: attemptOf(uuid()), automatic: false, questions: allQuestions() });
  }
  await deleteUser(db, leaving);
  for (const table of ["attempts", "submissions"]) {
    assert.equal(await count(`select count(*) as n from ${table} where user_id = $1`, [leaving]), 0, table);
  }
  assert.equal(await count(`select count(*) as n from users where id = $1`, [leaving]), 0);
  assert.equal(
    await count(`select count(*) as n from question_results r where not exists (select 1 from attempts a where a.id = r.attempt_id)`, []),
    0,
  );
  assert.equal((await listAttempts(db, staying)).length, 1);
});

test("the test login can never be turned on on Vercel or in production", async () => {
  const { testLoginEnabled } = await import("../lib/test-login");
  const saved = { ...process.env };
  const env = process.env as Record<string, string | undefined>;
  try {
    env.SIVAKU_TEST_LOGIN = "1";
    env.NODE_ENV = "development";
    delete env.VERCEL;
    assert.equal(testLoginEnabled(), true);
    env.VERCEL = "1";
    assert.throws(testLoginEnabled);
    delete env.VERCEL;
    env.NODE_ENV = "production";
    assert.throws(testLoginEnabled);
    delete env.SIVAKU_TEST_LOGIN;
    assert.equal(testLoginEnabled(), false);
  } finally {
    process.env = saved;
  }
});

// ---- V2 -----------------------------------------------------------------

test("the name and email are stored at sign-in, refreshed, and never erased by a sign-in without them", async () => {
  const id = await upsertUser(db, "profiled", { name: "  Ada Lovelace ", email: "ada@example.com" });
  const row = async () => (await db.query<{ name: string | null; email: string | null }>(`select name, email from users where id = $1`, [id])).rows[0];
  assert.deepEqual(await row(), { name: "Ada Lovelace", email: "ada@example.com" });
  assert.equal(await upsertUser(db, "profiled", { name: "Ada King", email: "ada@example.com" }), id);
  assert.equal((await row()).name, "Ada King");
  await upsertUser(db, "profiled");
  assert.deepEqual(await row(), { name: "Ada King", email: "ada@example.com" });
});

const at = (examId: string, id: string, startedAt: number, timed = false) => ({ id, examId, timed, startedAt });
const sentIn = (question: Question, passing: boolean, stats?: unknown) => ({ ...sent(question, passing), stats });

test("time summaries are stored per question, kept plausible, and never lost to a sender without them", async () => {
  const user = await upsertUser(db, "timer");
  const id = uuid();
  const attempt = at(bank.id, id, Date.now() - 10 * 60_000);
  const [b1] = bank.questions;
  // A first Test, then one claiming more time than the attempt has existed, a pass beyond it, and negative presses.
  await saveCheckpoint(db, user, { attempt, question: sentIn(b1, false, { activeMs: 90_000, runs: 3, tests: 1, firstFullPassMs: null }) });
  await saveCheckpoint(db, user, {
    attempt,
    question: sentIn(b1, true, { activeMs: 10 ** 9, runs: -4, tests: 2.6, firstFullPassMs: 10 ** 10 }),
  });
  let result = (await getAttemptDetail(db, user, id))!.results[0];
  assert.equal(result.variant, "a");
  assert.equal(result.repeat, false);
  assert.ok(result.stats);
  assert.ok(result.stats.activeMs <= 11 * 60_000 + 5_000 && result.stats.activeMs >= 10 * 60_000, `clamped: ${result.stats.activeMs}`);
  assert.equal(result.stats.runs, 0);
  assert.equal(result.stats.tests, 3);
  assert.equal(result.stats.firstFullPassMs, result.stats.activeMs);

  // A page from before V2 sends no stats: what is stored stays. The first pass never moves.
  await saveCheckpoint(db, user, { attempt, question: sent(b1, true) });
  await saveCheckpoint(db, user, { attempt, question: sentIn(b1, true, { activeMs: 5_000, runs: 1, tests: 9, firstFullPassMs: 1_000 }) });
  result = (await getAttemptDetail(db, user, id))!.results[0];
  assert.equal(result.stats?.tests, 9);
  assert.notEqual(result.stats?.firstFullPassMs, 1_000);

  // Malformed stats are refused like any other malformed input.
  await assert.rejects(saveCheckpoint(db, user, { attempt, question: sentIn(b1, true, "lots") }), InvalidInput);
  // Questions outside a bank have no variant.
  const sample = uuid();
  await saveCheckpoint(db, user, { attempt: at(exam.id, sample, Date.now() - 60_000), question: sent(q1, true) });
  const sampleResult = (await getAttemptDetail(db, user, sample))!.results[0];
  assert.equal(sampleResult.variant, null);
  assert.equal(sampleResult.stats, null);
});

test("new or repeat (served in any earlier attempt), and the comparison with the last submitted attempt", async () => {
  const user = await upsertUser(db, "repeater");
  const t0 = Date.now() - 3 * 60 * 60_000;
  const [first, second, third] = [uuid(), uuid(), uuid()];

  // Served is enough (handoff 3.7): an attempt never submitted, open for hours (its Test was saved
  // just now), served every question of the exam, so all are repeats later.
  await saveCheckpoint(db, user, { attempt: at(exam.id, first, t0), question: sent(q1, true) });
  const firstDetail = (await getAttemptDetail(db, user, first))!;
  assert.deepEqual(firstDetail.results.map((r) => r.repeat), [false]);
  await recordSubmission(db, user, { attempt: at(exam.id, second, t0 + 60 * 60_000), automatic: false, questions: allQuestions([q1.id]) });
  const secondDetail = (await getAttemptDetail(db, user, second))!;
  assert.deepEqual(new Set(secondDetail.results.map((r) => r.repeat)), new Set([true]));
  // "Since last attempt" still compares only with submitted attempts.
  assert.equal(secondDetail.previous, null);

  await recordSubmission(db, user, {
    attempt: at(exam.id, third, t0 + 2 * 60 * 60_000),
    automatic: false,
    questions: allQuestions([q1.id, q2.id]),
  });
  const thirdDetail = (await getAttemptDetail(db, user, third))!;
  assert.deepEqual(new Set(thirdDetail.results.map((r) => r.repeat)), new Set([true]));
  assert.deepEqual(thirdDetail.previous, { id: second, score: q1.meta.points, maxScore: secondDetail.attempt.maxScore });
  // Someone else's attempts are never "previous", and never make a repeat.
  const other = await upsertUser(db, "repeater-2");
  const theirs = uuid();
  await recordSubmission(db, other, { attempt: at(exam.id, theirs, Date.now() - 60_000), automatic: false, questions: allQuestions() });
  const theirDetail = (await getAttemptDetail(db, other, theirs))!;
  assert.equal(theirDetail.previous, null);
  assert.ok(theirDetail.results.every((r) => r.repeat === false));
});

test("served (3.7, refined): an earlier attempt needs activity in a question, or 2 minutes open", async () => {
  const { loadHistory, examReadiness } = await import("../lib/db/progress");
  const passing = bank.questions.map((q) => sent(q, true));
  const q3 = bank.questions[2];
  /** An abandoned attempt, then a submitted one: the second's repeat flags from the report, the stored ones, and the meter. */
  async function after(name: string, openMs: number, abandon: (user: string, attempt: ReturnType<typeof at>) => Promise<unknown>) {
    const user = await upsertUser(db, name);
    const now = Date.now();
    const earlier = { ...at(bank.id, uuid(), now - openMs), timed: true };
    await abandon(user, earlier);
    const next = uuid();
    await recordSubmission(db, user, { attempt: { ...at(bank.id, next, now - 1_000), timed: true }, automatic: false, questions: passing });
    const report = (await getAttemptDetail(db, user, next))!.results.map((r) => r.repeat);
    const stored = (
      await db.query<{ repeat: boolean }>(
        `select r.repeat from question_results r where attempt_id = $1 order by array_position($2::text[], r.question_id)`,
        [next, bank.questions.map((q) => q.id)],
      )
    ).rows.map((r) => r.repeat);
    const meter = examReadiness(bank, await loadHistory(db, user), Date.now()).slots.map((s) => s.results[0].isNew === false);
    return { report, stored, meter };
  }
  const all = (repeat: boolean) => bank.questions.map(() => repeat);

  // 10 seconds, nothing pressed: nothing reaches the server, so nothing was served.
  assert.deepEqual(await after("served-10s", 10_000, (user, earlier) => startAttempt(db, user, earlier)), {
    report: all(false),
    stored: all(false),
    meter: all(false),
  });

  // 40 seconds, Q3 Tested: only Q3.
  const tested = sentIn(q3, false, { activeMs: 20_000, runs: 0, tests: 1, firstFullPassMs: null });
  const onlyQ3 = bank.questions.map((q) => q.id === q3.id);
  assert.deepEqual(await after("served-q3", 40_000, (user, earlier) => saveCheckpoint(db, user, { attempt: earlier, question: tested })), {
    report: onlyQ3,
    stored: onlyQ3,
    meter: onlyQ3,
  });

  // 3 minutes (its last result saved now): every question.
  const idle = sent(bank.questions[0], false);
  assert.deepEqual(await after("served-3m", 3 * 60_000, (user, earlier) => saveCheckpoint(db, user, { attempt: earlier, question: idle })), {
    report: all(true),
    stored: all(true),
    meter: all(true),
  });
});

test("db/schema.sql upgrades a V1 database in place: old rows stay, with no time data", async () => {
  const v1 = await startTestPostgres(await freePort(), "scripts/fixtures/schema-v1.sql");
  const oldPool = new Pool({ connectionString: v1.url, max: 1 });
  const old = poolDb(oldPool);
  try {
    // A V1 user with two submitted attempts, written with V1's columns only.
    const { rows } = await old.query<{ id: string }>(`insert into users (google_sub) values ('v1-user') returning id`);
    const user = rows[0].id;
    const [a, b] = [uuid(), uuid()];
    for (const [i, id] of [a, b].entries()) {
      await old.query(
        `insert into attempts (id, user_id, exam_id, started_at, submitted_at, timed, score, max_score)
         values ($1, $2, $3, now() - make_interval(hours => $4), now() - make_interval(hours => $4) + interval '50 minutes', true, $5, 31)`,
        [id, user, exam.id, 10 - i, 6 + i * 6],
      );
      await old.query(
        `insert into question_results (attempt_id, question_id, points, max_points, compiled, cases) values ($1, $2, $3, 6, true, '[]')`,
        [id, q1.id, 6],
      );
    }

    // Twice: it must be safe to run again.
    const schema = readFileSync("db/schema.sql", "utf8");
    await old.query(schema);
    await old.query(schema);

    const detail = (await getAttemptDetail(old, user, b))!;
    assert.equal(detail.attempt.score, 12);
    assert.equal(detail.results[0].points, 6);
    assert.equal(detail.results[0].stats, null, "old results have no time data");
    assert.equal(detail.results[0].variant, null);
    assert.equal(detail.results[0].repeat, true, "worked out from the earlier attempt");
    assert.deepEqual(detail.previous, { id: a, score: 6, maxScore: 31 });
    assert.deepEqual((await old.query(`select name, email from users where id = $1`, [user])).rows[0], { name: null, email: null });
    // And the upgraded database takes V2 writes.
    assert.equal(await upsertUser(old, "v1-user", { name: "Old Student", email: "old@example.com" }), user);
  } finally {
    await oldPool.end();
    await v1.stop();
  }
});

test("last seen is written at sign-in, then at most once an hour", async () => {
  const id = await upsertUser(db, "seen");
  const seen = async () =>
    (await db.query<{ t: Date | null }>(`select last_seen_at as t from users where id = $1`, [id])).rows[0].t;
  assert.ok(await seen(), "set at sign-in");
  assert.equal(await touchUser(db, id), false, "not again within the hour");

  await db.query(`update users set last_seen_at = now() - interval '59 minutes' where id = $1`, [id]);
  assert.equal(await touchUser(db, id), false);
  await db.query(`update users set last_seen_at = now() - interval '61 minutes' where id = $1`, [id]);
  const before = (await seen())!.getTime();
  assert.equal(await touchUser(db, id), true);
  assert.ok((await seen())!.getTime() > before + 60 * 60_000);
  await db.query(`update users set last_seen_at = null where id = $1`, [id]);
  assert.equal(await touchUser(db, id), true, "a user from before V2");
  assert.equal(await touchUser(db, "not-a-uuid"), false);
});

test("active times scale down, in proportion, to fit the elapsed time", () => {
  const s = (activeMs: number, firstFullPassMs: number | null = null) => ({ activeMs, runs: 1, tests: 1, firstFullPassMs });
  const fitting = [s(60_000), null, s(30_000, 20_000)];
  assert.equal(fitActiveTimes(fitting, 90_000), fitting, "already within: unchanged");
  const fitted = fitActiveTimes([s(80_000), null, s(40_000, 30_000), s(0)], 60_000);
  assert.deepEqual(fitted, [s(40_000), null, s(20_000, 15_000), s(0)]);
  const odd = fitActiveTimes([s(1_000), s(1_000), s(1_000)], 1_000);
  assert.ok(odd.reduce((sum, x) => sum + (x?.activeMs ?? 0), 0) <= 1_000, "rounding never goes over");
  assert.deepEqual(fitActiveTimes([s(5_000, 5_000)], -10).map((x) => x?.activeMs), [0], "nothing left: 0");
});

test("a submission's active times never add up to more than the attempt's elapsed time", async () => {
  const user = await upsertUser(db, "overclaimer");
  const startedAt = Date.now() - 10 * 60_000;
  const [b1, b2] = bank.questions;
  const time = (activeMs: number) => ({ activeMs, runs: 0, tests: 1, firstFullPassMs: null });

  // Tests: Q1 claims 8 of the 10 minutes; Q2 then claims 8 more, and gets what is left.
  const tested = uuid();
  await saveCheckpoint(db, user, { attempt: at(bank.id, tested, startedAt), question: sentIn(b1, false, time(8 * 60_000)) });
  await saveCheckpoint(db, user, { attempt: at(bank.id, tested, startedAt), question: sentIn(b2, false, time(8 * 60_000)) });
  let results = (await getAttemptDetail(db, user, tested))!.results;
  const q = (id: string) => results.find((r) => r.questionId === id)!.stats!.activeMs;
  assert.equal(q(b1.id), 8 * 60_000);
  assert.ok(q(b2.id) <= 2 * 60_000 + 5_000 && q(b2.id) >= 2 * 60_000 - 5_000, `left over: ${q(b2.id)}`);

  // Submit: ten questions claiming 6 minutes each, 60 in all, after 10 minutes: scaled to fit, evenly.
  const submitted = uuid();
  await recordSubmission(db, user, {
    attempt: at(bank.id, submitted, startedAt),
    automatic: false,
    questions: bank.questions.map((question) => sentIn(question, false, time(6 * 60_000))),
  });
  results = (await getAttemptDetail(db, user, submitted))!.results;
  const total = results.reduce((sum, r) => sum + r.stats!.activeMs, 0);
  assert.ok(total <= 10 * 60_000 + 5_000 && total >= 10 * 60_000 - 5_000, `total ${total}`);
  assert.equal(new Set(results.map((r) => r.stats!.activeMs)).size, 1, "in proportion");
});

test("goals: one per exam, 50 to 100, editable; reached is noted once, and a new target starts again", async () => {
  const { setGoal, listGoals, markGoalReached } = await import("../lib/db/progress");
  const user = await upsertUser(db, "goal-setter");
  for (const [what, examId, target] of [
    ["below 50", bank.id, 49],
    ["above 100", bank.id, 101],
    ["not whole", bank.id, 80.5],
    ["not a number", bank.id, "80"],
    ["an unknown exam", "cs180/nope", 80],
  ] as const) {
    await assert.rejects(setGoal(db, user, examId, target), InvalidInput, what);
  }

  await setGoal(db, user, bank.id, 80);
  await setGoal(db, user, bank.id, 85);
  let goals = await listGoals(db, user);
  assert.deepEqual(goals.map((g) => [g.examId, g.target, g.reachedAt]), [[bank.id, 85, null]]);

  // Noted once: only the first call says so. A stale target is refused.
  assert.equal(await markGoalReached(db, user, bank.id, 80), false);
  assert.equal(await markGoalReached(db, user, bank.id, 85), true);
  assert.equal(await markGoalReached(db, user, bank.id, 85), false);
  // Saving the same target keeps it reached; a new one is a new goal.
  await setGoal(db, user, bank.id, 85);
  assert.notEqual((await listGoals(db, user))[0].reachedAt, null);
  await setGoal(db, user, bank.id, 90);
  goals = await listGoals(db, user);
  assert.equal(goals[0].reachedAt, null);
  assert.equal(await markGoalReached(db, user, bank.id, 90), true);

  // Nobody else's goals, and gone with the account.
  const other = await upsertUser(db, "goal-other");
  assert.deepEqual(await listGoals(db, other), []);
  assert.equal(await markGoalReached(db, other, bank.id, 90), false);
  await deleteUser(db, user);
  assert.equal(await count(`select count(*) as n from goals where user_id = $1`, [user]), 0);
});

test("readiness from the account: submitted attempts only, and the change one attempt made", async () => {
  const { loadHistory, examReadiness, readinessChange } = await import("../lib/db/progress");
  const user = await upsertUser(db, "ready");
  const t0 = Date.now() - 3 * 60 * 60_000;
  const passing = (ids: string[]) => bank.questions.map((q) => sent(q, ids.includes(q.id)));
  const pointsOf = (ids: string[]) => bank.questions.filter((q) => ids.includes(q.id)).reduce((s, q) => s + q.meta.points, 0);
  const firstIds = bank.questions.slice(0, 5).map((q) => q.id);
  const secondIds = bank.questions.slice(0, 8).map((q) => q.id);

  // Never submitted: ignored, but open for hours, so it served the exam and later attempts are repeats.
  const abandoned = uuid();
  await saveCheckpoint(db, user, { attempt: { ...at(bank.id, abandoned, t0), timed: true }, question: sent(bank.questions[0], true) });
  let r = examReadiness(bank, await loadHistory(db, user), Date.now());
  assert.equal(r.expected, 50);
  assert.equal(r.avgW, 0);

  const first = uuid();
  await recordSubmission(db, user, { attempt: { ...at(bank.id, first, t0 + 60_000), timed: true }, automatic: true, questions: passing(firstIds) });
  r = examReadiness(bank, await loadHistory(db, user), Date.now());
  assert.ok(Math.abs(r.expected - pointsOf(firstIds)) < 1e-9, "one attempt: its score");
  assert.equal(r.avgW, 0.5, "a repeat: the abandoned attempt served the exam first");

  const second = uuid();
  await recordSubmission(db, user, { attempt: { ...at(bank.id, second, t0 + 120_000), timed: true }, automatic: false, questions: passing(secondIds) });
  const change = await readinessChange(db, user, second);
  assert.deepEqual(change, { before: pointsOf(firstIds), after: Math.round((pointsOf(firstIds) + pointsOf(secondIds)) / 2) });
  assert.equal(await readinessChange(db, user, abandoned), null, "not submitted");
  const other = await upsertUser(db, "ready-other");
  assert.equal(await readinessChange(db, other, second), null, "not theirs");
});
