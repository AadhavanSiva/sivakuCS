import java.util.ArrayList;
import java.util.List;
import sivaku.harness.Check;

/**
 * Hidden tests for Shelf.add: every call is checked against a list doing the
 * same, for the books (by get), the size and the capacity. Each public static method is one case.
 */
public class Harness {

    final Shelf shelf = new Shelf();
    final List<Integer> model = new ArrayList<>();
    int capacity = 10;

    void addLast(int... books) {
        for (int b : books) {
            shelf.addLast(b);
            model.add(b);
            if (model.size() > capacity) {
                capacity *= 2;
            }
        }
    }

    /** add(index, book), then the whole shelf checked. */
    void add(int index, int book) {
        String what = "after add(" + index + ", " + book + ") with " + model.size() + " books";
        if (model.size() == capacity) {
            capacity *= 2;
        }
        shelf.add(index, book);
        model.add(index, book);
        holds(what);
    }

    void holds(String what) {
        int[] expected = model.stream().mapToInt(Integer::intValue).toArray();
        int[] actual = new int[shelf.getSize()];
        for (int i = 0; i < actual.length; i++) {
            actual[i] = shelf.get(i);
        }
        Check.ints(what + ": the books, by get(i)", expected, actual);
        Check.equal(what + ": getSize()", expected.length, shelf.getSize());
        Check.equal(what + ": getCapacity()", capacity, shelf.getCapacity());
    }

    void bad(int index) {
        String what = "add(" + index + ", 1) with " + model.size() + " books";
        Check.throwsException(what, IndexOutOfBoundsException.class, () -> shelf.add(index, 1));
        holds("after " + what);
    }

    void fill(int n) {
        for (int i = 0; i < n; i++) {
            addLast(100 + i);
        }
    }

    public static void sampleFromTheHandout() {
        Harness h = new Harness();
        h.addLast(410, 523, 860);
        h.add(1, 507);
    }

    public static void intoTheMiddle() {
        Harness h = new Harness();
        h.addLast(1, 2, 3, 4, 5);
        h.add(2, 9);
        h.add(4, 8);
        h.add(1, 7);
    }

    public static void atTheFrontAndTheEnd() {
        Harness h = new Harness();
        h.addLast(5, 6, 7);
        h.add(0, 4);
        h.add(4, 8);
        h.add(0, 3);
        h.add(6, 9);
    }

    public static void badIndexChangesNothing() {
        Harness h = new Harness();
        h.addLast(1, 2, 3);
        h.bad(4);
        h.bad(-1);
        h.bad(100);
        h.add(3, 4);
    }

    public static void fullArrayDoubles() {
        Harness h = new Harness();
        h.fill(10);
        h.add(5, 55);
        h.fill(9);
        h.add(0, 1);
        h.add(21, 2);
    }

    public static void fullAndBadIndex() {
        Harness h = new Harness();
        h.fill(10);
        h.bad(11);
        h.bad(-2);
        h.add(10, 7);
    }

    public static void intoAnEmptyShelf() {
        Harness h = new Harness();
        h.bad(1);
        h.add(0, 42);
        h.add(0, 41);
        h.add(2, 43);
    }

    public static void manyInserts() {
        Harness h = new Harness();
        for (int i = 0; i < 45; i++) {
            h.add((i * 7) % (h.model.size() + 1), i);
        }
        Check.equal("getCapacity() with 45 books", 80, h.shelf.getCapacity());
    }
}
