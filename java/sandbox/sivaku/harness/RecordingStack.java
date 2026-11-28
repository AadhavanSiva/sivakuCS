package sivaku.harness;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * An instrumented stack of ints for the two-structure questions (Midterm 4,
 * slot 6). It behaves as the question's given stack does (pop on an empty
 * stack throws a RuntimeException) and writes every push and pop to a log
 * it may share with other stacks, so a test can check what the student's
 * class did to each stack and when, and what each holds after every call.
 *
 * <p>A question's harness wraps it in a small class implementing the
 * question's own Stack interface.
 */
public final class RecordingStack {

    private final String name;
    private final List<String> log;
    private final List<Integer> items = new ArrayList<>();

    /** A stack whose pushes and pops are written to {@code log} as {@code name.push(3)} and {@code name.pop() 3}. */
    public RecordingStack(String name, List<String> log) {
        this.name = name;
        this.log = log;
    }

    public void push(int value) {
        log.add(name + ".push(" + value + ")");
        items.add(value);
    }

    public int pop() {
        if (items.isEmpty()) {
            log.add(name + ".pop() on empty");
            throw new RuntimeException("the stack is empty");
        }
        int value = items.remove(items.size() - 1);
        log.add(name + ".pop() " + value);
        return value;
    }

    public boolean isEmpty() {
        return items.isEmpty();
    }

    /** What the stack holds, bottom first. Not logged. */
    public int[] contents() {
        return items.stream().mapToInt(Integer::intValue).toArray();
    }

    /** How many pushes and pops this stack has had. */
    public long moves() {
        return log.stream().filter(e -> e.startsWith(name + ".")).count();
    }

    /** Checks what the stack holds, bottom first. */
    public void checkHolds(String what, int... expected) {
        if (!Arrays.equals(expected, contents())) {
            throw new AssertionError(what + ": " + name + ", bottom first ==> expected: <" + Arrays.toString(expected)
                    + "> but was: <" + Arrays.toString(contents()) + ">");
        }
    }
}
