// Active time on a question (V2 plan, section 4): time counts only while
// the editor or console has focus, the tab is visible, and there was input
// (a key or a click) in the last 60 seconds. Idle time doesn't count.
//
// A plain state machine over timestamps, so tests drive it with a made-up
// clock. Every event first "settles" the time since the last one under the
// old state, then changes the state. Nothing about the input itself is
// kept: only when the last one was.

export const IDLE_AFTER_MS = 60_000;

export class ActiveTimeTracker {
  private focused = false;
  private visible: boolean;
  private lastInputAt = -Infinity;
  private settledAt: number;
  private pendingMs = 0;

  constructor(now: number, { visible = true, focused = false } = {}) {
    this.settledAt = now;
    this.visible = visible;
    this.focused = focused;
  }

  /** Adds the active part of [settledAt, now): up to IDLE_AFTER_MS after the last input, while focused and visible. */
  private settle(now: number) {
    if (now <= this.settledAt) return;
    if (this.focused && this.visible) {
      const activeUntil = Math.min(now, this.lastInputAt + IDLE_AFTER_MS);
      if (activeUntil > this.settledAt) this.pendingMs += activeUntil - this.settledAt;
    }
    this.settledAt = now;
  }

  focus(now: number) {
    this.settle(now);
    this.focused = true;
  }

  blur(now: number) {
    this.settle(now);
    this.focused = false;
  }

  setVisible(visible: boolean, now: number) {
    this.settle(now);
    this.visible = visible;
  }

  /** A key press or click in the editor or console. */
  input(now: number) {
    this.settle(now);
    this.lastInputAt = now;
  }

  /** The active time since the last take, in whole milliseconds; resets it to 0. */
  take(now: number): number {
    this.settle(now);
    const ms = Math.floor(this.pendingMs);
    this.pendingMs -= ms;
    return ms;
  }
}
