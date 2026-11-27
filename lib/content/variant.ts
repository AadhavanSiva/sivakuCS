// Questions in a bank live at <exam>/slot-NN/variant-x; "x" is the
// difficulty rung (a = practice, b = real exam, c = retake). Questions
// outside a bank (the samples) have no variant.
export function variantOf(questionId: string): string | null {
  return /\/variant-([a-z])$/.exec(questionId)?.[1] ?? null;
}
