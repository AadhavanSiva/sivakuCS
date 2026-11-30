import sivaku.harness.Check;
import sivaku.harness.Fields;

/** Hidden tests for TrayPile: after each call, the value returned, the size, and isEmpty. Each public static method is one case. */
public class Harness {

    final TrayPile pile = new TrayPile();

    void push(int... numbers) {
        for (int n : numbers) {
            pile.push(n);
        }
    }

    void pops(int expected) {
        Check.equal("pop()", expected, pile.pop());
    }

    void peeks(int expected) {
        Check.equal("peek()", expected, pile.peek());
    }

    void holds(String what, int size) {
        Check.equal(what + ": size()", size, pile.size());
        Check.equal(what + ": isEmpty()", size == 0, pile.isEmpty());
    }

    /** Pops everything, checking each number from the top down, then that the pile is empty. */
    void popsAll(String what, int... topFirst) {
        for (int n : topFirst) {
            pops(n);
        }
        holds(what + ", once emptied", 0);
    }

    void empty(String what, Check.Action code) {
        RuntimeException e = Check.throwsException(what, RuntimeException.class, code);
        Check.equal(what + ": the exception's message", "the pile is empty", e.getMessage());
        holds("after " + what, 0);
    }

    public static void sampleFromTheHandout() {
        Harness h = new Harness();
        h.push(4, 7, 2);
        h.peeks(2);
        h.pops(2);
        h.pops(7);
        h.holds("after two pops", 1);
        h.pops(4);
        h.holds("after three pops", 0);
        h.empty("pop() on an empty pile", h.pile::pop);
    }

    public static void lastInFirstOut() {
        Harness h = new Harness();
        h.push(10, 20, 30, 40);
        h.pops(40);
        h.pops(30);
        h.push(35);
        h.popsAll("after pushing 35", 35, 20, 10);
    }

    public static void peekLeavesIt() {
        Harness h = new Harness();
        h.push(8, 6);
        h.peeks(6);
        h.peeks(6);
        h.holds("after two peeks", 2);
        h.pops(6);
        h.peeks(8);
        h.holds("after peek()", 1);
        h.popsAll("after peeking", 8);
    }

    public static void sizeAndIsEmpty() {
        Harness h = new Harness();
        h.holds("a new pile", 0);
        for (int i = 1; i <= 6; i++) {
            h.push(i);
            h.holds("after " + i + " pushes", i);
        }
        for (int i = 5; i >= 0; i--) {
            h.pile.pop();
            h.holds("down to " + i, i);
        }
    }

    public static void emptyPopThrows() {
        Harness h = new Harness();
        h.empty("pop() on a new pile", h.pile::pop);
        h.push(3);
        h.pops(3);
        h.empty("pop() once emptied", h.pile::pop);
        h.push(9);
        h.holds("after pushing again", 1);
    }

    public static void emptyPeekThrows() {
        Harness h = new Harness();
        h.empty("peek() on a new pile", h.pile::peek);
        h.push(3);
        h.peeks(3);
        h.pops(3);
        h.empty("peek() once emptied", h.pile::peek);
    }

    public static void sameNumberTwice() {
        Harness h = new Harness();
        h.push(5, 3, 5);
        h.pops(5);
        h.peeks(3);
        h.push(7, 7, 3);
        h.pops(3);
        h.popsAll("with repeated numbers", 7, 7, 3, 5);
    }

    public static void emptiedAndRefilled() {
        Harness h = new Harness();
        h.push(1, 2);
        h.popsAll("the first time", 2, 1);
        h.push(-4, 0, 12);
        h.peeks(12);
        h.popsAll("refilled", 12, 0, -4);
        h.empty("peek() at the end", h.pile::peek);
    }

    public static void onlyTheList() {
        Fields.only(TrayPile.class, "trays");
        Harness h = new Harness();
        h.push(1, 2, 3);
        h.pops(3);
        h.holds("after one pop", 2);
    }

    public static void longerRun() {
        Harness h = new Harness();
        for (int i = 0; i < 200; i++) {
            h.push(i % 7);
        }
        for (int i = 199; i >= 100; i--) {
            h.pops(i % 7);
        }
        h.holds("half way", 100);
        h.peeks(99 % 7);
        for (int i = 99; i >= 0; i--) {
            h.pops(i % 7);
        }
        h.holds("at the end", 0);
    }
}
