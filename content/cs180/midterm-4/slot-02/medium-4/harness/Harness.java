import sivaku.harness.Check;

/**
 * Hidden tests for the repaired RunStats. Every case includes an input that
 * shows one of the agent's bugs. Each public static method is one case.
 */
public class Harness {

    static int[] runs(int... minutes) {
        return minutes;
    }

    static String show(int[] minutes) {
        return java.util.Arrays.toString(minutes);
    }

    static void average(int[] minutes, double expected) {
        double actual;
        try {
            actual = RunStats.average(minutes);
        } catch (RuntimeException e) {
            throw new AssertionError("average(" + show(minutes) + ") threw " + e);
        }
        Check.equal("average(" + show(minutes) + ")", expected, actual, 1e-9);
    }

    static void longest(int[] minutes, int expected) {
        int actual;
        try {
            actual = RunStats.longestIndex(minutes);
        } catch (RuntimeException e) {
            throw new AssertionError("longestIndex(" + show(minutes) + ") threw " + e);
        }
        Check.equal("longestIndex(" + show(minutes) + ")", expected, actual);
    }

    static void shortest(int[] minutes, int expected) {
        int actual;
        try {
            actual = RunStats.shortest(minutes);
        } catch (RuntimeException e) {
            throw new AssertionError("shortest(" + show(minutes) + ") threw " + e);
        }
        Check.equal("shortest(" + show(minutes) + ")", expected, actual);
    }

    public static void sampleFromTheHandout() {
        int[] week = runs(30, 45, 20, 25);
        average(week, 30.0);
        longest(week, 1);
        shortest(week, 20);
    }

    public static void averageOfUnevenTotals() {
        average(runs(1, 2), 1.5);
        average(runs(10, 20, 25), 55.0 / 3);
        average(runs(7), 7.0);
    }

    public static void averageMore() {
        average(runs(), 0.0);
        average(runs(30, 31, 31, 31), 30.75);
        average(runs(5, 5, 5, 6), 5.25);
    }

    public static void longestTieGoesFirst() {
        longest(runs(40, 50, 50), 1);
        longest(runs(9, 9, 9), 0);
        longest(runs(12, 30, 18, 30, 7), 1);
    }

    public static void longestMore() {
        longest(runs(), -1);
        longest(runs(25), 0);
        longest(runs(60, 15, 60), 0);
        longest(runs(1, 2, 3, 4), 3);
    }

    public static void shortestOfNoRuns() {
        shortest(runs(), 0);
        shortest(runs(15), 15);
    }

    public static void shortestMore() {
        shortest(runs(33, 21, 40), 21);
        shortest(runs(8, 8, 9), 8);
        shortest(runs(50, 49, 48, 47), 47);
        shortest(runs(), 0);
    }
}
