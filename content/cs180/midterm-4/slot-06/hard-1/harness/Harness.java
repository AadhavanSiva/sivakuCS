import java.util.ArrayList;
import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.Fields;

/**
 * Hidden tests for TicketQueue on two instrumented stacks: after each call,
 * the value returned, what each stack holds and size(), so a test sees when
 * numbers move and that size() moves none. Each public static method is one case.
 */
public class Harness {

    final List<String> log = new ArrayList<>();
    final TestStack in = new TestStack("in", log);
    final TestStack out = new TestStack("out", log);
    final TicketQueue queue = new TicketQueue(in, out);

    /** Both stacks, bottom first, and size(). */
    void holds(String what, int[] inside, int[] outside) {
        in.recording.checkHolds(what, inside);
        out.recording.checkHolds(what, outside);
        size(what, inside.length + outside.length);
    }

    /** size() is this, and calling it pushed and popped nothing. */
    void size(String what, int expected) {
        int moves = log.size();
        Check.equal(what + ": size()", expected, queue.size());
        if (log.size() != moves) {
            throw new AssertionError(what + ": size() must not push or pop ==> expected: <no moves> but was: <"
                    + String.join(", ", log.subList(moves, log.size())) + ">");
        }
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
        Check.equal(what + ": the exception's message", "no tickets waiting", e.getMessage());
        holds("after " + what, of(), of());
    }

    static int[] of(int... numbers) {
        return numbers;
    }

    public static void sampleFromTheHandout() {
        Harness h = new Harness();
        h.add(41, 42, 43);
        h.size("after three adds", 3);
        h.removes(41);
        h.peeks(42);
        h.size("after remove() and peek()", 2);
        h.queue.clear();
        h.size("after clear()", 0);
        Check.equal("isEmpty() after clear()", true, h.queue.isEmpty());
    }

    public static void addPushesAndCounts() {
        Harness h = new Harness();
        h.size("a new TicketQueue", 0);
        h.add(4);
        h.holds("after adding 4", of(4), of());
        h.add(5, 6);
        h.holds("after adding 5 and 6", of(4, 5, 6), of());
    }

    public static void movesOnlyWhenOutIsEmpty() {
        Harness h = new Harness();
        h.add(4, 5, 6);
        h.removes(4);
        h.holds("after the first remove()", of(), of(6, 5));
        h.add(7);
        h.removes(5);
        h.holds("after adding 7 and removing 5", of(7), of(6));
        h.removes(6);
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
        h.removes(8);
        h.holds("after remove()", of(), of(9));
    }

    public static void sizeMovesNothing() {
        Harness h = new Harness();
        h.add(1, 2, 3);
        h.size("three on in", 3);
        h.removes(1);
        h.add(4);
        h.size("one on in, two on out", 3);
        h.size("asked again", 3);
        h.holds("after asking size()", of(4), of(3, 2));
    }

    public static void nothingWaitingThrows() {
        Harness h = new Harness();
        h.nothingWaiting("remove() on a new TicketQueue", h.queue::remove);
        h.nothingWaiting("peek() on a new TicketQueue", h.queue::peek);
        h.add(3);
        h.removes(3);
        h.nothingWaiting("remove() once emptied", h.queue::remove);
        h.nothingWaiting("remove() once emptied, again", h.queue::remove);
        h.add(5);
        h.holds("after adding 5", of(5), of());
    }

    public static void clearEmptiesBothStacks() {
        Harness h = new Harness();
        h.add(1, 2, 3);
        h.removes(1);
        h.add(4, 5);
        h.holds("before clear()", of(4, 5), of(3, 2));
        h.queue.clear();
        h.holds("after clear()", of(), of());
        Check.equal("isEmpty() after clear()", true, h.queue.isEmpty());
        h.queue.clear();
        h.holds("after clear() on an empty TicketQueue", of(), of());
    }

    public static void usableAfterClear() {
        Harness h = new Harness();
        h.add(1, 2);
        h.peeks(1);
        h.queue.clear();
        h.add(7, 8);
        h.holds("after clear() and two adds", of(7, 8), of());
        h.removes(7);
        h.removes(8);
        h.nothingWaiting("remove() at the end", h.queue::remove);
    }

    public static void onlyTheseFields() {
        Fields.only(TicketQueue.class, "in", "out", "count");
        Harness h = new Harness();
        h.add(1, 2);
        h.removes(1);
        h.holds("after add(1), add(2), remove()", of(), of(2));
    }

    public static void longerRun() {
        Harness h = new Harness();
        for (int i = 1; i <= 20; i++) {
            h.add(i);
        }
        for (int i = 1; i <= 7; i++) {
            h.removes(i);
        }
        h.size("after 20 adds and 7 removes", 13);
        h.add(21, 22);
        h.peeks(8);
        h.size("after two more adds and a peek", 15);
        for (int i = 8; i <= 20; i++) {
            h.removes(i);
        }
        h.holds("with 21 and 22 left", of(21, 22), of());
        h.queue.clear();
        h.add(30);
        h.peeks(30);
        h.holds("at the end", of(), of(30));
    }
}
