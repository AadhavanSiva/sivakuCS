package sivaku.harness;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;

/**
 * Assertions for hidden test harnesses (a question's harness/ folder).
 *
 * <p>A failed check throws an AssertionError whose message the student sees
 * on the sample case, in JUnit's style:
 * {@code describe a student ==> expected: <Student of CS> but was: <null>}.
 * Hidden cases show only pass or fail.
 */
public final class Check {

    private Check() {
    }

    public static void equal(String what, Object expected, Object actual) {
        if (!Objects.equals(expected, actual)) {
            throw failure(what, expected, actual);
        }
    }

    public static void equal(String what, long expected, long actual) {
        if (expected != actual) {
            throw failure(what, expected, actual);
        }
    }

    public static void equal(String what, boolean expected, boolean actual) {
        if (expected != actual) {
            throw failure(what, expected, actual);
        }
    }

    /** Equal within {@code tolerance}, for computed doubles. */
    public static void equal(String what, double expected, double actual, double tolerance) {
        if (!(Math.abs(expected - actual) <= tolerance)) {
            throw failure(what, expected, actual);
        }
    }

    public static void isTrue(String what, boolean condition) {
        if (!condition) {
            throw failure(what, true, false);
        }
    }

    public static void fail(String message) {
        throw new AssertionError(message);
    }

    /**
     * Two lists of lines are the same, in order: on a difference, says which
     * line first differs (from 1), or which is missing or extra. For a
     * transcript, a log of calls, or any sequence of texts.
     */
    public static void lines(String what, List<String> expected, List<String> actual) {
        if (actual == null) {
            throw failure(what, expected, null);
        }
        int n = Math.min(expected.size(), actual.size());
        for (int i = 0; i < n; i++) {
            if (!Objects.equals(expected.get(i), actual.get(i))) {
                throw failure(what + ", line " + (i + 1), expected.get(i), actual.get(i));
            }
        }
        if (actual.size() < expected.size()) {
            throw failure(what + ", line " + (n + 1), expected.get(n), "no such line");
        }
        if (actual.size() > expected.size()) {
            throw failure(what + ", line " + (n + 1), "no such line", actual.get(n));
        }
    }

    /** Two int arrays are equal, element by element. */
    public static void ints(String what, int[] expected, int[] actual) {
        if (!Arrays.equals(expected, actual)) {
            throw failure(what, Arrays.toString(expected), Arrays.toString(actual));
        }
    }

    /**
     * A doubly linked list holds {@code expected}: read forwards it is
     * {@code expected}, and read backwards (along the prev links) it is
     * {@code expected} reversed, so a missing or wrong prev link is caught.
     */
    public static void bothWays(String what, int[] expected, int[] forwards, int[] backwards) {
        ints(what + ": toArray()", expected, forwards);
        int[] reversed = new int[expected.length];
        for (int i = 0; i < expected.length; i++) {
            reversed[i] = expected[expected.length - 1 - i];
        }
        ints(what + ": toArrayBackwards()", reversed, backwards);
    }

    /** Code that must throw an exception of this type (or a subclass); returns it. */
    public static <T extends Throwable> T throwsException(String what, Class<T> type, Action code) {
        try {
            code.run();
        } catch (Throwable thrown) {
            if (type.isInstance(thrown)) {
                return type.cast(thrown);
            }
            throw failure(what + " throws", type.getSimpleName(), thrown.getClass().getSimpleName());
        }
        throw failure(what + " throws", type.getSimpleName(), "nothing thrown");
    }

    /** Code for {@link #throwsException}; it may throw anything. */
    @FunctionalInterface
    public interface Action {
        void run() throws Throwable;
    }

    private static AssertionError failure(String what, Object expected, Object actual) {
        return new AssertionError(what + " ==> expected: <" + expected + "> but was: <" + actual + ">");
    }
}
