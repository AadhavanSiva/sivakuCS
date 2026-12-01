import java.util.ArrayList;
import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.Fields;

/**
 * Hidden tests for QueueStack on two instrumented queues: after each call,
 * the value returned and what each queue holds. Each public static method is one case.
 */
public class Harness {

    final List<String> log = new ArrayList<>();
    final TestQueue main = new TestQueue("main", log);
    final TestQueue spare = new TestQueue("spare", log);
    final QueueStack stack = new QueueStack(main, spare);

    /** main front first, and spare empty. */
    void holds(String what, int... onMain) {
        main.checkHolds(what, onMain);
        spare.checkHolds(what);
        Check.equal(what + ": isEmpty()", onMain.length == 0, stack.isEmpty());
    }

    void push(int... numbers) {
        for (int n : numbers) {
            stack.push(n);
        }
    }

    void pops(int expected) {
        Check.equal("pop()", expected, stack.pop());
    }

    void peeks(int expected) {
        Check.equal("peek()", expected, stack.peek());
    }

    void empty(String what, Check.Action code) {
        RuntimeException e = Check.throwsException(what, RuntimeException.class, code);
        Check.equal(what + ": the exception's message", "the stack is empty", e.getMessage());
        holds("after " + what);
    }

    public static void sampleFromTheHandout() {
        Harness h = new Harness();
        h.push(1, 2, 3);
        h.pops(3);
        h.peeks(2);
        h.pops(2);
    }

    public static void pushAddsToMain() {
        Harness h = new Harness();
        h.holds("a new QueueStack");
        h.push(4, 5, 6);
        h.holds("after pushing 4, 5, 6", 4, 5, 6);
    }

    public static void popTakesTheLatest() {
        Harness h = new Harness();
        h.push(10, 20, 30, 40);
        h.pops(40);
        h.pops(30);
        h.push(35);
        h.pops(35);
        h.pops(20);
        h.holds("after four pops", 10);
    }

    public static void spareEndsEmpty() {
        Harness h = new Harness();
        h.push(7, 8, 9);
        h.pops(9);
        h.holds("after pop(), the others back on main in order", 7, 8);
        h.push(1);
        h.holds("after push(1)", 7, 8, 1);
    }

    public static void peekLeavesIt() {
        Harness h = new Harness();
        h.push(3, 6, 9);
        h.peeks(9);
        h.holds("after peek()", 3, 6, 9);
        h.peeks(9);
        h.holds("after peek() again", 3, 6, 9);
        h.pops(9);
        h.peeks(6);
        h.holds("after pop() and peek()", 3, 6);
    }

    public static void oneNumber() {
        Harness h = new Harness();
        h.push(5);
        h.peeks(5);
        h.holds("after peek() on one number", 5);
        h.pops(5);
        h.holds("after popping the only number");
        h.push(6);
        h.holds("after push(6)", 6);
    }

    public static void emptyThrows() {
        Harness h = new Harness();
        h.empty("pop() on a new QueueStack", h.stack::pop);
        h.empty("peek() on a new QueueStack", h.stack::peek);
        h.push(2);
        h.pops(2);
        h.empty("pop() once emptied", h.stack::pop);
        h.empty("peek() once emptied", h.stack::peek);
    }

    public static void isEmptyFollows() {
        Harness h = new Harness();
        Check.equal("isEmpty() on a new QueueStack", true, h.stack.isEmpty());
        h.push(1, 2);
        Check.equal("isEmpty() with two numbers", false, h.stack.isEmpty());
        h.pops(2);
        Check.equal("isEmpty() with one number", false, h.stack.isEmpty());
        h.pops(1);
        Check.equal("isEmpty() once emptied", true, h.stack.isEmpty());
    }

    public static void onlyTheTwoQueues() {
        Fields.only(QueueStack.class, "main", "spare");
        Harness h = new Harness();
        h.push(1, 2);
        h.pops(2);
        h.holds("after push(1), push(2), pop()", 1);
    }

    public static void longerRun() {
        Harness h = new Harness();
        for (int i = 1; i <= 12; i++) {
            h.push(i);
        }
        for (int i = 12; i >= 8; i--) {
            h.pops(i);
        }
        h.peeks(7);
        h.push(50, 51);
        h.pops(51);
        h.peeks(50);
        h.holds("near the end", 1, 2, 3, 4, 5, 6, 7, 50);
    }
}
