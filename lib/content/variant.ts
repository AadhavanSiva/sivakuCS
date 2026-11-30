// The versions of a question in a bank: <exam>/slot-NN/<version>.
//
// Two naming schemes, read the same way:
//   variant-a, variant-b, ...          Midterms 1 to 3 (no difficulty: medium)
//   easy-N, medium-N, hard-N           the difficulty ladder (Midterm 4 on)
// Questions outside a bank (the samples) have no version.

export type Difficulty = "easy" | "medium" | "hard";
export const DIFFICULTIES: readonly Difficulty[] = ["easy", "medium", "hard"];

/** How many versions of each difficulty a full slot has: 1 easy, 4 medium, 2 hard. */
export const LADDER: Record<Difficulty, number> = { easy: 1, medium: 4, hard: 2 };

/** A version folder's name: "variant-a", or a rung of the ladder such as "medium-1". */
export const VERSION_NAME = /^(?:variant-[a-z]|(?:easy|medium|hard)-[1-9]\d*)$/;
const VERSION_AT_END = /\/(variant-[a-z]|(?:easy|medium|hard)-[1-9]\d*)$/;

/**
 * The version a question id ends in, as stored with its results: "a" for
 * variant-a (as before the ladder), "medium-1" for a rung; null outside a bank.
 */
export function variantOf(questionId: string): string | null {
  const name = VERSION_AT_END.exec(questionId)?.[1];
  if (!name) return null;
  return name.startsWith("variant-") ? name.slice("variant-".length) : name;
}

/** "cs180/midterm-4/slot-02/medium-1" → "cs180/midterm-4/slot-02": a version's slot. Outside a bank, the question itself. */
export const slotOf = (questionId: string) => questionId.replace(VERSION_AT_END, "");

/** The difficulty a version folder's name gives, or null for variant-x. */
export function difficultyOfName(name: string): Difficulty | null {
  const rung = /^(easy|medium|hard)-\d+$/.exec(name)?.[1];
  return (rung as Difficulty | undefined) ?? null;
}

/** A question's difficulty: what meta.json says, or medium (Midterms 1 to 3 have none). */
export const difficultyOf = (meta: { difficulty?: Difficulty }): Difficulty => meta.difficulty ?? "medium";

/**
 * Version folders in serving order: variant-a, variant-b, ...; then the
 * ladder as easy, medium, hard, each by number (so medium-2 before medium-10).
 */
export function sortVersions(names: string[]): string[] {
  const key = (name: string): [number, number, string] => {
    const rung = /^(easy|medium|hard)-(\d+)$/.exec(name);
    if (!rung) return [-1, 0, name];
    return [DIFFICULTIES.indexOf(rung[1] as Difficulty), Number(rung[2]), name];
  };
  return [...names].sort((a, b) => {
    const [ka, kb] = [key(a), key(b)];
    return ka[0] - kb[0] || ka[1] - kb[1] || ka[2].localeCompare(kb[2]);
  });
}

/**
 * The version an exam serves until the fresh-exam picker exists: the
 * benchmark, medium-1 (or the first medium), else the first in order.
 */
export function benchmarkVersion(names: string[]): string | undefined {
  const sorted = sortVersions(names);
  return sorted.find((name) => difficultyOfName(name) === "medium") ?? sorted[0];
}

// ---- Whole-exam versions (Midterm 4 on) ----------------------------------
// A ladder exam is offered as whole-exam versions: version "medium-2" is
// every slot's medium-2 question. Students pick one on the exam's version
// page; each version is its own exam (lib/content/load.ts loadExamVersions).

/** The ladder's seven versions, in the version page's order: easy-1, medium-1..4, hard-1..2. */
export const LADDER_VERSIONS: readonly string[] = DIFFICULTIES.flatMap((d) =>
  Array.from({ length: LADDER[d] }, (_, i) => `${d}-${i + 1}`),
);

/** The benchmark version (design: the practice test's closest sibling). */
export const BENCHMARK_VERSION = "medium-1";

/** "easy-1" → "Easy" (there is one), "medium-2" → "Medium 2", "hard-1" → "Hard 1". */
export function versionLabel(name: string): string {
  const d = difficultyOfName(name);
  if (!d) return name;
  const word = `${d[0].toUpperCase()}${d.slice(1)}`;
  return LADDER[d] === 1 ? word : `${word} ${name.slice(d.length + 1)}`;
}

/** A difficulty as students see it: "Easy", "Medium", "Hard". */
export const difficultyLabel = (d: Difficulty) => `${d[0].toUpperCase()}${d.slice(1)}`;
