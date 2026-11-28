"use server";

// Goals, from the Progress page. As in attempts.ts: the user comes from the
// session, never the browser, and errors come back as results.
import { currentUserId } from "@/auth";
import { getExam } from "@/lib/content";
import { InvalidInput } from "@/lib/db/attempts";
import { getDb } from "@/lib/db/pool";
import { type Goal, examReadiness, listGoals, loadHistory, markGoalReached, setGoal } from "@/lib/db/progress";
import { goalState } from "@/lib/stats/readiness";

type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

async function asUser<T extends object>(fn: (userId: string) => Promise<T>): Promise<Result<T>> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "You are signed out. Sign in again to set a goal." };
  try {
    return { ok: true, ...(await fn(userId)) };
  } catch (error) {
    if (error instanceof InvalidInput) return { ok: false, error: error.message };
    console.error("Saving the goal failed:", error);
    return { ok: false, error: "The server could not save this just now." };
  }
}

/** Sets or changes the goal for an exam: a whole percentage from 50 to 100. */
export async function setGoalAction(examId: string, target: number): Promise<Result<{ goal: Goal }>> {
  return asUser(async (userId) => ({ goal: await setGoal(getDb(), userId, examId, target) }));
}

/**
 * The Progress page shows a goal reached for the first time: checks it here
 * (never on the browser's word) and notes it, once. first is true for
 * exactly one call per goal, which plays the celebration.
 */
export async function celebrateGoalAction(examId: string): Promise<Result<{ first: boolean }>> {
  return asUser(async (userId) => {
    const exam = getExam(examId);
    const db = getDb();
    const goal = (await listGoals(db, userId)).find((g) => g.examId === examId);
    if (!exam || !goal || goal.reachedAt !== null) return { first: false };
    const state = goalState(examReadiness(exam, await loadHistory(db, userId), Date.now()), goal.target);
    if (state.kind !== "reached") return { first: false };
    return { first: await markGoalReached(db, userId, examId, goal.target) };
  });
}
