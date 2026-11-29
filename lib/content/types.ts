import type { ApiMember } from "../autocomplete/reference-api";
import type { Question } from "../grading/types";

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
};
