import java.util.ArrayList;
import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.Fields;

/**
 * Hidden tests for LowStack on two instrumented stacks: after each call,
 * the value returned and what each stack holds. Each public static method is one case.
 */
public class Harness {

    final List<String> log = new ArrayList<>();
    final TestStack values = new TestStack("values", log);
    final TestStack lows = new TestStack("lows", log);
    final LowStack stack = new LowStack(values, lows);

    /** Both stacks, bottom first. */
    void holds(String what, int[] expectedValues, int[] expectedLows) {
        values.recording.checkHolds(what, expectedValues);
        lows.recording.checkHolds(what, expectedLows);
    }

    void push(int... numbers) {
        for (int n : numbers) {
            stack.push(n);
        }
    }

    void pops(int expected) {
        Check.equal("pop()", expected, stack.pop());
    }

    void min(int expected) {
        Check.equal("min()", expected, stack.min());
    }

    void emptyError(String what, Check.Action code) {
        RuntimeException e = Check.throwsException(what, RuntimeException.class, code);
        Check.equal(what + ": the exception's message", "the stack is empty", e.getMessage());
    }

    static int[] of(int... numbers) {
        return numbers;
    }

    public static void sampleFromTheHandout() {
        Harness h = new Harness();
        h.push(5, 3, 8);
        h.min(3);
        h.pops(8);
        h.pops(3);
        h.min(5);
    }

    public static void pushesOnBoth() {
        Harness h = new Harness();
        h.push(5);
        h.holds("after push(5)", of(5), of(5));
        h.push(3);
        h.holds("after push(3)", of(5, 3), of(5, 3));
        h.push(8);
        h.holds("after push(8)", of(5, 3, 8), of(5, 3));
        h.push(1);
        h.holds("after push(1)", of(5, 3, 8, 1), of(5, 3, 1));
    }

    public static void equalSmallest() {
        Harness h = new Harness();
        h.push(4, 4);
        h.holds("after push(4) twice", of(4, 4), of(4, 4));
        h.pops(4);
        h.holds("after one pop()", of(4), of(4));
        h.min(4);
    }

    public static void popsLowsOnlyWhenEqual() {
        Harness h = new Harness();
        h.push(2, 7, 1);
        h.pops(1);
        h.holds("after pop() of 1", of(2, 7), of(2));
        h.pops(7);
        h.holds("after pop() of 7", of(2), of(2));
        h.min(2);
    }

    public static void minChangesNothing() {
        Harness h = new Harness();
        h.push(6, 2, 9);
        h.min(2);
        h.holds("after min()", of(6, 2, 9), of(6, 2));
        h.min(2);
        h.holds("after min() again", of(6, 2, 9), of(6, 2));
    }

    public static void emptyThrows() {
        Harness h = new Harness();
        h.emptyError("pop() on a new LowStack", h.stack::pop);
        h.emptyError("min() on a new LowStack", h.stack::min);
        h.push(3);
        h.pops(3);
        h.emptyError("pop() once emptied", h.stack::pop);
        h.emptyError("min() once emptied", h.stack::min);
        h.holds("once emptied", of(), of());
    }

    public static void isEmptyFollows() {
        Harness h = new Harness();
        Check.equal("isEmpty() on a new LowStack", true, h.stack.isEmpty());
        h.push(9, 10);
        Check.equal("isEmpty() after two pushes", false, h.stack.isEmpty());
        h.pops(10);
        Check.equal("isEmpty() after one pop()", false, h.stack.isEmpty());
        h.pops(9);
        Check.equal("isEmpty() after two pop()s", true, h.stack.isEmpty());
    }

    public static void onlyTheTwoStacks() {
        Fields.only(LowStack.class, "values", "lows");
        Harness h = new Harness();
        h.push(4, 1);
        h.holds("after push(4), push(1)", of(4, 1), of(4, 1));
    }

    public static void longerRun() {
        Harness h = new Harness();
        h.push(7, 9, 3, 3, 8, 2);
        h.min(2);
        h.pops(2);
        h.min(3);
        h.pops(8);
        h.pops(3);
        h.min(3);
        h.pops(3);
        h.min(7);
        h.push(7, 1);
        h.holds("after pushing 7 and 1 again", of(7, 9, 7, 1), of(7, 7, 1));
        h.pops(1);
        h.pops(7);
        h.min(7);
        h.holds("near the end", of(7, 9), of(7));
    }

    public static void negativeNumbers() {
        Harness h = new Harness();
        h.push(-1, 0, -1, -3, -3);
        h.holds("after the pushes", of(-1, 0, -1, -3, -3), of(-1, -1, -3, -3));
        h.pops(-3);
        h.min(-3);
        h.pops(-3);
        h.min(-1);
        h.pops(-1);
        h.min(-1);
        h.holds("after three pop()s", of(-1, 0), of(-1));
    }
}
