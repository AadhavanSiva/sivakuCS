// V2 Part F: the readiness meter's calculation on its own (no browser).
// The worked examples are design handoff 3.6, to the decimals shown there.
import { expect, test } from "@playwright/test";
import { getExam } from "../lib/content";
import type { Exam } from "../lib/content/types";
import { examReadiness, servedBefore } from "../lib/db/progress";
import {
  DIFFICULTY_WEIGHT,
  type AttemptRecord,
  type QuestionRecord,
  type SlotResult,
  type SlotSpec,
  attemptsToFirmUp,
  displayPercent,
  examResults,
  fastestGain,
  goalState,
  readiness,
  resultWeight,
  servedIn,
  slotOf,
} from "../lib/stats/readiness";

const DAY = 24 * 60 * 60_000;
const NOW = Date.UTC(2026, 10, 27, 12);

/** Midterm 1's points by slot, as 3.6 gives them. */
const MT1_POINTS = [4, 7, 8, 9, 10, 10, 10, 12, 14, 16];
const MT1: SlotSpec[] = MT1_POINTS.map((points, i) => ({ key: `slot-${i + 1}`, points }));
const CASE1 = [1, 1, 1, 1, 0.8, 0.6, 0.9, 0.5, 0.5, 0.75];
const CASE3_NEW = [1, 1, 1, 1, 0.9, 0.8, 1, 0.75, 0.7, 0.85];

/** One whole exam's results: a fraction per slot. */
const sitting = (fractions: number[], how: Omit<SlotResult, "slot" | "f">): SlotResult[] =>
  fractions.map((f, i) => ({ slot: `slot-${i + 1}`, f, ...how }));

const shown = (r: ReturnType<typeof readiness>) => ({ expected: r.expected.toFixed(1), avgW: r.avgW.toFixed(2), h: r.h.toFixed(1) });

test("3.6 no data: 50.0, avgW 0.00, h 15.0", () => {
  const r = readiness(MT1, []);
  expect(shown(r)).toEqual({ expected: "50.0", avgW: "0.00", h: "15.0" });
  expect(r.slots.every((s) => s.noData && s.e === 0.5)).toBe(true);
  expect(r.early).toBe(true);
});

test("3.6 case 1: one fresh timed exam today makes the meter that exam's score", () => {
  expect(CASE1.reduce((sum, f, i) => sum + f * MT1_POINTS[i], 0)).toBeCloseTo(76);
  const r = readiness(MT1, sitting(CASE1, { isNew: true, timed: true, ageDays: 0 }));
  expect(shown(r)).toEqual({ expected: "76.0", avgW: "1.00", h: "7.5" });
});

test("3.6 case 2: a perfect repeat, untimed, moves it less than real improvement would", () => {
  const results = [
    ...sitting(CASE1, { isNew: true, timed: true, ageDays: 7 }),
    ...sitting(Array(10).fill(1), { isNew: false, timed: false, ageDays: 0 }),
  ];
  expect(resultWeight(results[0]).toFixed(3)).toBe("0.707");
  expect(resultWeight(results[10]).toFixed(1)).toBe("0.4");
  expect(shown(readiness(MT1, results))).toEqual({ expected: "84.7", avgW: "1.11", h: "7.1" });
});

test("3.6 case 3: a second fresh timed exam", () => {
  expect(CASE3_NEW.reduce((sum, f, i) => sum + f * MT1_POINTS[i], 0)).toBeCloseTo(87.4);
  const results = [
    ...sitting(CASE1, { isNew: true, timed: true, ageDays: 10 }),
    ...sitting(CASE3_NEW, { isNew: true, timed: true, ageDays: 0 }),
  ];
  expect(resultWeight(results[0]).toFixed(3)).toBe("0.610");
  const r = readiness(MT1, results);
  expect(shown(r)).toEqual({ expected: "83.1", avgW: "1.61", h: "5.7" });
  expect(r.early).toBe(false);
});

test("3.6 case 4: old data keeps the estimate but widens the range", () => {
  const results = sitting(CASE1, { isNew: true, timed: true, ageDays: 28 });
  expect(resultWeight(results[0])).toBe(0.25);
  expect(shown(readiness(MT1, results))).toEqual({ expected: "76.0", avgW: "0.25", h: "12.0" });
});

test("h never goes below 3", () => {
  const many = Array.from({ length: 6 }, () => sitting(CASE1, { isNew: true, timed: true, ageDays: 0 })).flat();
  expect(readiness(MT1, many).h).toBe(3);
});

// ---- From stored attempts --------------------------------------------------

const mt3 = getExam("cs180/midterm-3") as Exam;
const mt1 = getExam("cs180/midterm-1") as Exam;
const ids = (exam: Exam) => exam.questions.map((q) => q.id);
const slotsOf = (exam: Exam): SlotSpec[] => exam.questions.map((q) => ({ key: slotOf(q.id), points: q.meta.points }));

/** Every question of the attempt at the given fraction, as stored results. */
const records = (exam: Exam, attemptId: string, fractions: number[]): QuestionRecord[] =>
  exam.questions.map((q, i) => ({ attemptId, questionId: q.id, points: Math.round(fractions[i] * q.meta.points), maxPoints: q.meta.points }));

const attempt = (id: string, daysAgo: number, submitted: boolean, timed = true): AttemptRecord => ({
  id,
  startedAt: NOW - daysAgo * DAY - 60 * 60_000,
  submittedAt: submitted ? NOW - daysAgo * DAY : null,
  timed,
});

test("Midterm 3: seven slots; one timed attempt makes the meter its score", () => {
  expect(slotsOf(mt3)).toHaveLength(7);
  const fractions = [1, 0.5, 1, 0.5, 1, 0.5, 0.25];
  const stored = records(mt3, "a", fractions);
  const score = stored.reduce((sum, r) => sum + r.points, 0);
  const r = readiness(slotsOf(mt3), examResults(ids(mt3), [attempt("a", 0, true)], stored, NOW));
  expect(r.maxPoints).toBe(100);
  expect(r.expected).toBeCloseTo(score, 6);
  expect(displayPercent(r)).toBe(score);
  expect(r.avgW).toBe(1);
});

test("a result 31 days old is ignored; one 30 days old still counts", () => {
  const stored = [...records(mt1, "old", Array(10).fill(1)), ...records(mt1, "recent", Array(10).fill(1))];
  const old = examResults(ids(mt1), [attempt("old", 31, true)], stored, NOW);
  expect(old).toEqual([]);
  expect(readiness(slotsOf(mt1), old).expected).toBe(50);
  const recent = examResults(ids(mt1), [attempt("recent", 30, true)], stored, NOW);
  expect(recent).toHaveLength(10);
  expect(recent[0].ageDays).toBe(30);
});

test("an attempt submitted automatically when time ran out counts; one never submitted does not, but makes later ones repeats", () => {
  // Auto-submitted: stored like any submission (submitted_at set), so it counts in full.
  const auto = examResults(ids(mt1), [attempt("auto", 0, true)], records(mt1, "auto", CASE1), NOW);
  expect(readiness(slotsOf(mt1), auto).expected).toBeCloseTo(76, 6);

  // Abandoned first (after an hour's work), then submitted: the abandoned one is ignored, and the later one is a repeat (3.7).
  const attempts = [{ ...attempt("abandoned", 2, false), lastActivityAt: NOW - 2 * DAY }, attempt("later", 1, true)];
  const stored = [...records(mt1, "abandoned", Array(10).fill(1)), ...records(mt1, "later", CASE1)];
  const results = examResults(ids(mt1), attempts, stored, NOW);
  expect(results).toHaveLength(10);
  expect(results.every((r) => r.attemptId === "later" && !r.isNew && r.ageDays === 1)).toBe(true);
  expect(readiness(slotsOf(mt1), results).expected).toBeCloseTo(76, 6);
});

test("a question never opened counts as 0; only the first attempt at an exam is new", () => {
  const stored = records(mt1, "first", CASE1).slice(1);
  const results = examResults(ids(mt1), [attempt("first", 3, true, false), attempt("second", 1, true)], stored, NOW);
  const first = results.filter((r) => r.attemptId === "first");
  expect(first[0].f).toBe(0);
  expect(first.every((r) => r.isNew && !r.timed && r.ageDays === 3)).toBe(true);
  // "second" has no results stored at all: every question 0, and a repeat.
  expect(results.filter((r) => r.attemptId === "second").every((r) => r.f === 0 && !r.isNew)).toBe(true);
});

// 3.7 as refined in review: an earlier attempt served a question only with activity in it, or open 2+ minutes.
const STARTED = NOW - 2 * DAY;
const abandoned = (openMs: number | null): AttemptRecord => ({
  id: "abandoned",
  startedAt: STARTED,
  submittedAt: null,
  timed: true,
  lastActivityAt: openMs === null ? null : STARTED + openMs,
});
const nextAttempt = (earlier: AttemptRecord, earlierRecords: QuestionRecord[]) => {
  const next = attempt("next", 1, true);
  const results = examResults(ids(mt1), [earlier, next], [...earlierRecords, ...records(mt1, "next", CASE1)], NOW);
  return results.map((r) => r.isNew);
};
const q3 = ids(mt1)[2];

test("an abandoned 10-second attempt with no activity serves nothing: the next attempt is all new", () => {
  // Nothing saved at all (no Test, no Submit): no known last activity.
  expect(nextAttempt(abandoned(null), [])).toEqual(Array(10).fill(true));
  // Or a result saved 10 seconds in with no activity recorded in it.
  const idle = [{ attemptId: "abandoned", questionId: ids(mt1)[0], points: 0, maxPoints: 4, active: false }];
  expect(nextAttempt(abandoned(10_000), idle)).toEqual(Array(10).fill(true));
  expect(servedIn(abandoned(10_000), ids(mt1)[0], idle)).toBe(false);
});

test("an abandoned attempt where only Q3 was Tested: only Q3 is a repeat", () => {
  const tested = [{ attemptId: "abandoned", questionId: q3, points: 4, maxPoints: 8, active: true }];
  const isNew = nextAttempt(abandoned(40_000), tested);
  expect(isNew).toEqual(ids(mt1).map((id) => id !== q3));
  // And the meter weighs it so: Q3 at half weight, the rest in full.
  const next = readiness(slotsOf(mt1), examResults(ids(mt1), [abandoned(40_000), attempt("next", 1, true)], [...tested, ...records(mt1, "next", CASE1)], NOW));
  expect(next.slots.map((s) => s.W.toFixed(3))).toEqual(next.slots.map((s, i) => (i === 2 ? 0.5 : 1) * 0.5 ** (1 / 14)).map((w) => w.toFixed(3)));
});

test("an abandoned 3-minute attempt serves every question: the next attempt is all repeats", () => {
  const idle = [{ attemptId: "abandoned", questionId: ids(mt1)[0], points: 0, maxPoints: 4, active: false }];
  expect(nextAttempt(abandoned(3 * 60_000), idle)).toEqual(Array(10).fill(false));
  // The line is 2 minutes exactly.
  expect(servedIn(abandoned(2 * 60_000), q3, [])).toBe(true);
  expect(servedIn(abandoned(2 * 60_000 - 1), q3, [])).toBe(false);
  // A submitted attempt counts from start to submission.
  expect(servedIn({ id: "s", startedAt: STARTED, submittedAt: STARTED + 90_000, timed: true }, q3, [])).toBe(false);
  expect(servedIn({ id: "s", startedAt: STARTED, submittedAt: STARTED + 150_000, timed: true }, q3, [])).toBe(true);
});

// ---- What the page says ----------------------------------------------------

test("attempts to firm up an early estimate: a first try adds 1.0, every later one 0.5", () => {
  expect(attemptsToFirmUp(0, false)).toBe(2);
  expect(attemptsToFirmUp(1, true)).toBe(1);
  expect(attemptsToFirmUp(0.25, true)).toBe(3);
  // Served but never submitted (an abandoned attempt): the next one is already a repeat.
  expect(attemptsToFirmUp(0, true)).toBe(3);
  expect(attemptsToFirmUp(1.5, true)).toBe(0);
  expect(attemptsToFirmUp(1.61, true)).toBe(0);
});

test("goal states: reached needs the score and a firm estimate; close is within 5 points", () => {
  const one = readiness(MT1, sitting(CASE1, { isNew: true, timed: true, ageDays: 0 })); // 76, avgW 1.0
  const two = readiness(MT1, [
    ...sitting(CASE1, { isNew: true, timed: true, ageDays: 0 }),
    ...sitting(CASE1, { isNew: false, timed: true, ageDays: 0 }),
  ]); // 76, avgW 1.5
  expect(goalState(one, null)).toEqual({ kind: "none" });
  expect(goalState(two, 76)).toEqual({ kind: "reached", gap: 0 });
  expect(goalState(one, 70).kind).toBe("early");
  expect(goalState(two, 80)).toEqual({ kind: "close", gap: 4 });
  expect(goalState(two, 81)).toEqual({ kind: "close", gap: 5 });
  expect(goalState(two, 82)).toEqual({ kind: "gap", gap: 6 });
});

test("the fastest gain is the slot with the most recoverable points", () => {
  const r = readiness(MT1, sitting(CASE1, { isNew: true, timed: true, ageDays: 0 }));
  // Losses: slot 10 4.0, slot 9 7.0, slot 8 6.0, slot 6 4.0, slot 5 2.0...
  const best = fastestGain(r)!;
  expect(best.key).toBe("slot-9");
  expect(best.recoverable).toBeCloseTo(7);
  expect(fastestGain(readiness(MT1, sitting(Array(10).fill(1), { isNew: true, timed: true, ageDays: 0 })))).toBeNull();
  // With no data every slot is at half: the biggest slot.
  expect(fastestGain(readiness(MT1, []))!.key).toBe("slot-10");
});

// ---- Exam specs section 11: the difficulty factor (Midterm 4's ladder) -------------

/** Midterm 4's points by slot. */
const MT4: SlotSpec[] = [16, 16, 14, 18, 18, 18].map((points, i) => ({ key: `slot-${i + 1}`, points }));

test("section 11: the weight has a difficulty factor: easy 0.5, medium 1.0, hard 0.75; none is medium", () => {
  const today = { isNew: true, timed: true, ageDays: 0 };
  expect(resultWeight({ ...today, difficulty: "easy" })).toBe(0.5);
  expect(resultWeight({ ...today, difficulty: "medium" })).toBe(1);
  expect(resultWeight({ ...today, difficulty: "hard" })).toBe(0.75);
  expect(resultWeight(today)).toBe(1);
  expect(DIFFICULTY_WEIGHT).toEqual({ easy: 0.5, medium: 1, hard: 0.75 });
});

test("section 11 worked example: one fresh timed exam of all-medium questions makes the meter its score", () => {
  const fractions = [1, 0.75, 0.5, 1, 0.5, 0.25];
  const r = readiness(MT4, sitting(fractions, { isNew: true, timed: true, ageDays: 0, difficulty: "medium" }));
  const score = MT4.reduce((sum, s, i) => sum + s.points * fractions[i], 0);
  expect(r.expected).toBeCloseTo(score, 10);
  expect(displayPercent(r)).toBe(Math.round(score));
});

test("section 11 worked example: an easy result of f = 1 in place of a medium moves that slot's estimate less than a medium f = 1 would", () => {
  // Yesterday: all medium at half marks. Today, a second fresh exam, full marks on slot 1: easy, or medium.
  const before = sitting([0.5, 0.5, 0.5, 0.5, 0.5, 0.5], { isNew: true, timed: true, ageDays: 1, difficulty: "medium" });
  const today = (difficulty: "easy" | "medium") => sitting([1, 0.5, 0.5, 0.5, 0.5, 0.5], { isNew: true, timed: true, ageDays: 0, difficulty: "medium" })
    .map((r, i) => (i === 0 ? { ...r, difficulty } : r));
  const start = readiness(MT4, before).slots[0].e;
  const withEasy = readiness(MT4, [...before, ...today("easy")]).slots[0].e;
  const withMedium = readiness(MT4, [...before, ...today("medium")]).slots[0].e;
  expect(start).toBe(0.5);
  expect(withEasy).toBeGreaterThan(start);
  expect(withEasy - start).toBeLessThan(withMedium - start);
  // w_yesterday = 0.5^(1/14) ≈ 0.952: easy gives (0.952·0.5 + 0.5·1) / 1.452, medium (0.952·0.5 + 1) / 1.952.
  const w = 0.5 ** (1 / 14);
  expect(withEasy).toBeCloseTo((w * 0.5 + 0.5) / (w + 0.5), 10);
  expect(withMedium).toBeCloseTo((w * 0.5 + 1) / (w + 1), 10);
});

test("versions: an attempt open 2 minutes served only the questions its version had", () => {
  const m1: AttemptRecord = { id: "a1", startedAt: NOW - 2 * DAY, submittedAt: NOW - 2 * DAY + 30 * 60_000, timed: true, questionIds: ["x/slot-01/medium-1"] };
  expect(servedIn(m1, "x/slot-01/medium-1", [])).toBe(true);
  expect(servedIn(m1, "x/slot-01/medium-2", [])).toBe(false);
  // Without the list (one version per slot), it served every question, as before.
  expect(servedIn({ ...m1, questionIds: undefined }, "x/slot-01/medium-2", [])).toBe(true);
});

test("Midterm 4: every version feeds the one meter, and new is per question version", () => {
  const family = getExam("cs180/midterm-4")!;
  const medium1 = getExam("cs180/midterm-4/medium-1")!;
  expect(family.versions?.map((v) => v.label)).toEqual(["Easy", "Medium 1", "Medium 2", "Medium 3", "Medium 4", "Hard 1", "Hard 2"]);
  expect(medium1.version).toMatchObject({ family: "cs180/midterm-4", name: "medium-1", difficulty: "medium" });
  // Two attempts at Medium 1: full marks, then a repeat at half marks.
  const attempts = [
    { id: "b1", examId: medium1.id, startedAt: NOW - 3 * DAY, submittedAt: NOW - 3 * DAY + 50 * 60_000, timed: true },
    { id: "b2", examId: medium1.id, startedAt: NOW - DAY, submittedAt: NOW - DAY + 50 * 60_000, timed: true },
  ];
  const records: QuestionRecord[] = attempts.flatMap((a, n) =>
    medium1.questions.map((q) => ({ attemptId: a.id, questionId: q.id, points: n === 0 ? q.meta.points : q.meta.points / 2, maxPoints: q.meta.points, active: true })),
  );
  const history = { attempts, records };
  const r = examReadiness(family, history, NOW);
  // Slot 1: w 0.5^(3/14) first try at f = 1, 0.5 · 0.5^(1/14) repeat at f = 0.5.
  const w1 = 0.5 ** (3 / 14);
  const w2 = 0.5 * 0.5 ** (1 / 14);
  expect(r.slots[0].e).toBeCloseTo((w1 + w2 * 0.5) / (w1 + w2), 10);
  expect(r.slots[0].results.map((x) => x.isNew)).toEqual([true, false]);
  // A version's meter is its exam's.
  expect(examReadiness(medium1, history, NOW).expected).toBeCloseTo(r.expected, 10);
  // Easy, Medium 2 to 4 and Hard 1 are complete too, and none of their questions has been served: the next attempt need not be all repeats.
  expect(servedBefore(family, history)).toBe(false);
  // Once attempts at Medium 2, Easy, Hard 1, Medium 3 and Medium 4 have served their questions (open over 2 minutes), every version has been.
  const served = (id: string, n: string) => ({ id: n, examId: id, startedAt: NOW - DAY, submittedAt: NOW - DAY + 50 * 60_000, timed: true });
  const withMedium2 = { attempts: [...attempts, served("cs180/midterm-4/medium-2", "b3")], records };
  expect(servedBefore(family, withMedium2)).toBe(false);
  const withEasy = { attempts: [...withMedium2.attempts, served("cs180/midterm-4/easy-1", "b4")], records };
  expect(servedBefore(family, withEasy)).toBe(false);
  const withHard = { attempts: [...withEasy.attempts, served("cs180/midterm-4/hard-1", "b5")], records };
  expect(servedBefore(family, withHard)).toBe(false);
  const withMedium3 = { attempts: [...withHard.attempts, served("cs180/midterm-4/medium-3", "b6")], records };
  expect(servedBefore(family, withMedium3)).toBe(false);
  const all = { attempts: [...withMedium3.attempts, served("cs180/midterm-4/medium-4", "b7")], records };
  expect(servedBefore(family, all)).toBe(true);
  expect(getExam("cs180/midterm-4/hard-1")!.version).toMatchObject({ name: "hard-1", label: "Hard 1", difficulty: "hard" });
  expect(getExam("cs180/midterm-4/easy-1")!.version).toMatchObject({ name: "easy-1", label: "Easy", difficulty: "easy" });
  expect(servedBefore(family, { attempts: [], records: [] })).toBe(false);
});
