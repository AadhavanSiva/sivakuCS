// V2 Part A: the active-time tracker on its own (no browser), on a made-up
// clock. Time counts only while focused, visible, and within 60 s of input.
import { expect, test } from "@playwright/test";
import { ActiveTimeTracker, IDLE_AFTER_MS } from "../lib/stats/active-time";

const S = 1000;

/** A tracker that has just been focused at t = 0. */
function focusedAt0() {
  const t = new ActiveTimeTracker(0);
  t.focus(0);
  return t;
}

test("focus without any input counts nothing", () => {
  const t = focusedAt0();
  expect(t.take(10 * 60 * S)).toBe(0);
});

test("input counts until the next input, and up to 60 s after the last one", () => {
  const t = focusedAt0();
  t.input(0);
  t.input(20 * S);
  expect(t.take(30 * S)).toBe(30 * S);
  // The last input was at 20 s: active until 80 s, then idle.
  expect(t.take(5 * 60 * S)).toBe(50 * S);
  expect(IDLE_AFTER_MS).toBe(60 * S);
});

test("idle time is not counted, and new input starts counting again", () => {
  const t = focusedAt0();
  t.input(0);
  // Away from the keyboard for 10 minutes, focus never left.
  t.input(10 * 60 * S);
  expect(t.take(10 * 60 * S + 30 * S)).toBe(60 * S + 30 * S);
});

test("a hidden tab does not count, even with recent input", () => {
  const t = focusedAt0();
  t.input(0);
  t.setVisible(false, 10 * S);
  expect(t.take(40 * S)).toBe(10 * S);
  // Back after 30 s: the input 40 s ago still counts for its last 20 s.
  t.setVisible(true, 40 * S);
  expect(t.take(2 * 60 * S)).toBe(20 * S);
});

test("time with focus elsewhere does not count", () => {
  const t = focusedAt0();
  t.input(0);
  t.blur(15 * S);
  t.input(20 * S); // A key press outside the editor never reaches it, but even so:
  expect(t.take(50 * S)).toBe(15 * S);
  t.focus(50 * S);
  expect(t.take(60 * S)).toBe(10 * S);
});

test("a tracker that starts hidden or unfocused counts nothing until both change", () => {
  const hidden = new ActiveTimeTracker(0, { visible: false, focused: true });
  hidden.input(0);
  expect(hidden.take(30 * S)).toBe(0);
  const unfocused = new ActiveTimeTracker(0);
  unfocused.input(0);
  expect(unfocused.take(30 * S)).toBe(0);
});

test("take hands over each millisecond once", () => {
  const t = focusedAt0();
  t.input(0);
  const parts = [t.take(1_500), t.take(1_500), t.take(4_250), t.take(70 * S)];
  expect(parts).toEqual([1_500, 0, 2_750, 60 * S - 4_250]);
  expect(parts.reduce((a, b) => a + b, 0)).toBe(60 * S);
});

test("events out of order never count time twice or backwards", () => {
  const t = focusedAt0();
  t.input(10 * S);
  expect(t.take(5 * S)).toBe(0);
  expect(t.take(20 * S)).toBe(10 * S);
});
