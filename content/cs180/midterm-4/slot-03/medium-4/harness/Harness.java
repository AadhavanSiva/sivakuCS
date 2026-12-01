import java.util.ArrayList;
import java.util.List;
import sivaku.harness.Check;

/**
 * Hidden tests for Roster.remove: every call is checked against a list doing
 * the same, for the value returned, the numbers (by get), the size and the
 * capacity. Each public static method is one case.
 */
public class Harness {

    final Roster roster = new Roster();
    final List<Integer> model = new ArrayList<>();
    int capacity = 10;

    void add(int... numbers) {
        for (int n : numbers) {
            roster.add(n);
            model.add(n);
            if (model.size() > capacity) {
                capacity *= 2;
            }
        }
    }

    /** n numbers, 1 to n. */
    void upTo(int n) {
        for (int i = 1; i <= n; i++) {
            add(i);
        }
    }

    void remove(int number) {
        String what = "remove(" + number + ") with " + model.size() + " numbers";
        boolean expected = model.remove(Integer.valueOf(number));
        if (expected && model.size() * 4 < capacity && capacity > 10) {
            capacity /= 2;
        }
        Check.equal(what, expected, roster.remove(number));
        holds("after " + what);
    }

    void holds(String what) {
        int[] expected = model.stream().mapToInt(Integer::intValue).toArray();
        int[] actual = new int[roster.getSize()];
        for (int i = 0; i < actual.length; i++) {
            actual[i] = roster.get(i);
        }
        Check.ints(what + ": the numbers, by get(i)", expected, actual);
        Check.equal(what + ": getSize()", expected.length, roster.getSize());
        Check.equal(what + ": getCapacity()", capacity, roster.getCapacity());
    }

    public static void sampleFromTheHandout() {
        Harness h = new Harness();
        h.add(7, 23, 10, 23);
        h.remove(23);
        h.remove(99);
    }

    public static void firstOccurrenceOnly() {
        Harness h = new Harness();
        h.add(5, 8, 5, 8, 5);
        h.remove(5);
        h.remove(8);
        h.remove(5);
        h.remove(5);
        h.remove(5);
    }

    public static void notFoundChangesNothing() {
        Harness h = new Harness();
        h.remove(1);
        h.add(4, 6, 8);
        h.remove(5);
        h.remove(-4);
        h.upTo(20);
        h.remove(0);
        h.remove(21);
        h.remove(6);
    }

    public static void firstAndLast() {
        Harness h = new Harness();
        h.add(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
        h.remove(1);
        h.remove(10);
        h.remove(9);
        h.add(11);
        h.remove(2);
    }

    public static void shrinksBelowAQuarter() {
        Harness h = new Harness();
        h.upTo(21);
        // 40 slots: 20 down to 10 numbers keep them; 9 is fewer than a quarter.
        for (int n = 1; n <= 12; n++) {
            h.remove(n);
        }
    }

    public static void aQuarterExactlyStays() {
        Harness h = new Harness();
        h.upTo(20);
        // 20 slots: 5 numbers is exactly a quarter and stays; 4 halves to 10.
        for (int n = 20; n >= 5; n--) {
            h.remove(n);
        }
    }

    public static void neverBelowTen() {
        Harness h = new Harness();
        h.upTo(11);
        for (int n = 1; n <= 11; n++) {
            h.remove(n);
        }
        h.add(3);
        h.remove(3);
    }

    public static void contentsAfterShrinking() {
        Harness h = new Harness();
        h.upTo(41);
        for (int n = 41; n >= 1; n -= 2) {
            h.remove(n);
        }
        for (int n = 2; n <= 40; n += 4) {
            h.remove(n);
        }
        h.upTo(5);
    }
}
