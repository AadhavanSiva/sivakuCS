// The one list of topic tags, shared by every exam. A question's meta.json
// "topics" and an exam's exam.json "topics" use only these, spelled exactly
// so; `npm run verify` checks it. Order: roughly the order CS 18000 teaches them.
export const TOPICS = [
  "Output formatting",
  "Input parsing",
  "Conditionals",
  "Integer division & %",
  "Loops",
  "Strings",
  "Arrays",
  "2D arrays",
  "ArrayList",
  "File I/O",
  "Classes",
  "toString & equals",
  "Composition",
  "Interfaces",
  "Inheritance",
  "instanceof",
  "Exceptions",
  "Swing",
  "Threads",
  "synchronized",
  "JUnit",
  "Sockets",
  "Agent loops",
  "Agent verification",
  "Dynamic arrays",
  "Linked lists",
  "Stacks",
  "Queues",
] as const;

export type Topic = (typeof TOPICS)[number];

export const isTopic = (value: unknown): value is Topic => typeof value === "string" && (TOPICS as readonly string[]).includes(value);
