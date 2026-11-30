import type { ApiMember } from "../autocomplete/reference-api";
import type { Question } from "../grading/types";
import type { Difficulty } from "./variant";

/** exam.json */
export type ExamMeta = {
  title: string;
  /** Length of the timed attempt. */
  minutes: number;
  /** Short labels for what the exam covers, in question order: the chips on the exam list. */
  topics?: string[];
  /** Markdown shown on the Exam Instructions slide. */
  instructions: string;
  /**
   * Unreleased: development only, like the samples (left off the exam list
   * and Progress, and its pages 404 in production), and excused from the
   * 100-points-per-exam rule.
   */
  draft?: boolean;
};

/** An exam as the site serves it: no solutions, no broken variants. */
export type Exam = {
  /** "<course>/<exam>" */
  id: string;
  meta: ExamMeta;
  /** reference.md */
  reference: string;
  /** reference.md and meta.instructions as HTML; added by `npm run content` for the site. */
  referenceHtml?: string;
  instructionsHtml?: string;
  /** The reference sheet's methods, for autocomplete; added by `npm run content`. */
  referenceApi?: ApiMember[];
  questions: Question[];
  /**
   * A ladder exam (Midterm 4 on), offered as whole-exam versions: every
   * version in the version page's order, complete or not. Its own questions
   * are the benchmark's, for its readiness meter and goal; students open a
   * version, never this exam itself.
   */
  versions?: ExamVersion[];
  /** One version of a ladder exam: its own id ("cs180/midterm-4/medium-2"), attempts, results and storage. */
  version?: { family: string; name: string; label: string; difficulty: Difficulty };
};

export type ExamVersion = {
  /** The folder name in every slot: "medium-2". */
  name: string;
  /** "Medium 2" */
  label: string;
  difficulty: Difficulty;
  /** medium-1: the practice test's closest sibling. */
  benchmark: boolean;
  /** Every slot has this version; otherwise it is "Coming soon" and cannot be opened. */
  available: boolean;
  /** The version's exam id: "<family id>/<name>". */
  id: string;
};
