import sivaku.harness.Check;
import sivaku.harness.Fields;

/** Hidden tests for LinkedDeque: after every call, the value returned, the deque read forwards and backwards, and its size. */
public class Harness {

    final LinkedDeque deque = new LinkedDeque();

    /** The deque holds exactly these numbers: forwards, backwards, size() and isEmpty(). */
    void holds(String what, int... expected) {
        Check.bothWays(what, expected, deque.toArray(), deque.toArrayBackwards());
        Check.equal(what + ": size()", expected.length, deque.size());
        Check.equal(what + ": isEmpty()", expected.length == 0, deque.isEmpty());
    }

    void first(int expected) {
        Check.equal("removeFirst()", expected, deque.removeFirst());
    }

    void last(int expected) {
        Check.equal("removeLast()", expected, deque.removeLast());
    }

    void empty(String what, Check.Action code, String message) {
        RuntimeException e = Check.throwsException(what, RuntimeException.class, code);
        Check.equal(what + ": the exception's message", message, e.getMessage());
        holds("after " + what);
    }

    public static void sampleFromTheHandout() {
        Harness h = new Harness();
        h.deque.addLast(2);
        h.deque.addLast(3);
        h.deque.addFirst(1);
        h.holds("after addLast(2), addLast(3), addFirst(1)", 1, 2, 3);
        h.first(1);
        h.last(3);
        h.holds("after removeFirst() and removeLast()", 2);
    }

    public static void addFirstOrder() {
        Harness h = new Harness();
        h.deque.addFirst(3);
        h.deque.addFirst(2);
        h.deque.addFirst(1);
        h.holds("after addFirst(3), addFirst(2), addFirst(1)", 1, 2, 3);
    }

    public static void addLastOrder() {
        Harness h = new Harness();
        h.deque.addLast(1);
        h.deque.addLast(2);
        h.deque.addLast(3);
        h.holds("after addLast(1), addLast(2), addLast(3)", 1, 2, 3);
    }

    public static void addsToAnEmptyDeque() {
        Harness h = new Harness();
        h.deque.addFirst(5);
        h.holds("after addFirst(5) on an empty deque", 5);
        h.deque.addLast(6);
        h.holds("then addLast(6)", 5, 6);
        Harness g = new Harness();
        g.deque.addLast(7);
        g.holds("after addLast(7) on an empty deque", 7);
        g.deque.addFirst(6);
        g.holds("then addFirst(6)", 6, 7);
    }

    public static void removeFirstLinks() {
        Harness h = new Harness();
        for (int i = 1; i <= 4; i++) {
            h.deque.addLast(i);
        }
        h.first(1);
        h.holds("after removeFirst()", 2, 3, 4);
        h.first(2);
        h.holds("after removeFirst() again", 3, 4);
        h.deque.addFirst(9);
        h.holds("then addFirst(9)", 9, 3, 4);
    }

    public static void removeLastLinks() {
        Harness h = new Harness();
        for (int i = 1; i <= 4; i++) {
            h.deque.addLast(i);
        }
        h.last(4);
        h.holds("after removeLast()", 1, 2, 3);
        h.last(3);
        h.holds("after removeLast() again", 1, 2);
        h.deque.addLast(9);
        h.holds("then addLast(9)", 1, 2, 9);
    }

    public static void emptyMessages() {
        Harness h = new Harness();
        h.empty("removeFirst() on an empty deque", h.deque::removeFirst, "nothing at the front");
        h.empty("removeLast() on an empty deque", h.deque::removeLast, "nothing at the back");
        h.deque.addLast(1);
        h.last(1);
        h.empty("removeLast() once emptied", h.deque::removeLast, "nothing at the back");
        h.empty("removeFirst() once emptied", h.deque::removeFirst, "nothing at the front");
    }

    public static void emptiedAndReused() {
        Harness h = new Harness();
        h.deque.addFirst(1);
        h.last(1);
        h.holds("after removeLast() of the only number");
        h.deque.addLast(2);
        h.holds("then addLast(2)", 2);
        h.first(2);
        h.holds("after removeFirst() of the only number");
        h.deque.addFirst(3);
        h.deque.addLast(4);
        h.holds("then addFirst(3) and addLast(4)", 3, 4);
    }

    public static void onlyTheNodes() {
        Fields.only(LinkedDeque.class, "head", "tail", "size");
        Harness h = new Harness();
        h.deque.addFirst(2);
        h.deque.addLast(3);
        h.first(2);
        h.holds("after addFirst(2), addLast(3), removeFirst()", 3);
    }

    public static void longerRun() {
        Harness h = new Harness();
        for (int i = 1; i <= 20; i++) {
            h.deque.addLast(i);
            h.deque.addFirst(-i);
        }
        for (int i = 20; i >= 11; i--) {
            h.first(-i);
            h.last(i);
        }
        int[] left = new int[20];
        for (int i = 0; i < 10; i++) {
            left[i] = -10 + i;
            left[10 + i] = i + 1;
        }
        h.holds("after 40 adds and 20 removes", left);
    }
}
