import java.util.ArrayList;
import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.Fields;

/**
 * Hidden tests for PairQueue on two instrumented stacks: after each call,
 * the value returned and what each stack holds, so a test sees when
 * numbers move. Each public static method is one case.
 */
public class Harness {

    final List<String> log = new ArrayList<>();
    final TestStack in = new TestStack("in", log);
    final TestStack out = new TestStack("out", log);
    final PairQueue queue = new PairQueue(in, out);

    /** Both stacks, bottom first. */
    void holds(String what, int[] inside, int[] outside) {
        in.recording.checkHolds(what, inside);
        out.recording.checkHolds(what, outside);
    }

    void add(int... numbers) {
        for (int n : numbers) {
            queue.add(n);
        }
    }

    void removes(int expected) {
        Check.equal("remove()", expected, queue.remove());
    }

    void peeks(int expected) {
        Check.equal("peek()", expected, queue.peek());
    }

    void nothingWaiting(String what, Check.Action code) {
        RuntimeException e = Check.throwsException(what, RuntimeException.class, code);
        Check.equal(what + ": the exception's message", "nothing is waiting", e.getMessage());
    }

    static int[] of(int... numbers) {
        return numbers;
    }

    public static void sampleFromTheHandout() {
        Harness h = new Harness();
        h.add(1, 2, 3);
        h.removes(1);
        h.peeks(2);
        h.removes(2);
    }

    public static void addPushesOntoIn() {
        Harness h = new Harness();
        h.add(4, 5, 6);
        h.holds("after adding 4, 5, 6", of(4, 5, 6), of());
    }

    public static void firstRemoveMovesEverything() {
        Harness h = new Harness();
        h.add(4, 5, 6);
        h.removes(4);
        h.holds("after the first remove()", of(), of(6, 5));
    }

    public static void noMoveWhileOutHasNumbers() {
        Harness h = new Harness();
        h.add(4, 5, 6);
        h.removes(4);
        h.add(7);
        h.holds("after adding 7", of(7), of(6, 5));
        h.removes(5);
        h.holds("after remove() of 5", of(7), of(6));
    }

    public static void moveAgainOnceOutIsEmpty() {
        Harness h = new Harness();
        h.add(4, 5);
        h.removes(4);
        h.add(6, 7);
        h.removes(5);
        h.holds("out just emptied", of(6, 7), of());
        h.removes(6);
        h.holds("after moving again", of(), of(7));
        h.removes(7);
        h.holds("all taken", of(), of());
    }

    public static void peekLeavesTheNumber() {
        Harness h = new Harness();
        h.add(8, 9);
        h.peeks(8);
        h.holds("after peek()", of(), of(9, 8));
        h.peeks(8);
        h.holds("after peek() again", of(), of(9, 8));
        h.add(10);
        h.removes(8);
        h.peeks(9);
        h.holds("near the end", of(10), of(9));
    }

    public static void nothingWaitingThrows() {
        Harness h = new Harness();
        h.nothingWaiting("remove() on a new PairQueue", h.queue::remove);
        h.nothingWaiting("peek() on a new PairQueue", h.queue::peek);
        h.add(3);
        h.removes(3);
        h.nothingWaiting("remove() once emptied", h.queue::remove);
        h.nothingWaiting("peek() once emptied", h.queue::peek);
        h.holds("once emptied", of(), of());
    }

    public static void isEmptySeesBothStacks() {
        Harness h = new Harness();
        Check.equal("isEmpty() on a new PairQueue", true, h.queue.isEmpty());
        h.add(5);
        Check.equal("isEmpty() with a number on in", false, h.queue.isEmpty());
        h.add(6);
        h.removes(5);
        Check.equal("isEmpty() with a number on out", false, h.queue.isEmpty());
        h.removes(6);
        Check.equal("isEmpty() once both are taken", true, h.queue.isEmpty());
    }

    public static void onlyTheTwoStacks() {
        Fields.only(PairQueue.class, "in", "out");
        Harness h = new Harness();
        h.add(1, 2);
        h.removes(1);
        h.holds("after add(1), add(2), remove()", of(), of(2));
    }

    public static void longerRun() {
        Harness h = new Harness();
        h.add(1, 2, 3);
        h.removes(1);
        h.add(4, 5);
        h.peeks(2);
        h.removes(2);
        h.removes(3);
        h.holds("after taking 1, 2 and 3", of(4, 5), of());
        h.add(6);
        h.removes(4);
        h.holds("after taking 4", of(), of(6, 5));
        h.removes(5);
        h.peeks(6);
        h.removes(6);
        Check.equal("isEmpty() at the end", true, h.queue.isEmpty());
    }
}
