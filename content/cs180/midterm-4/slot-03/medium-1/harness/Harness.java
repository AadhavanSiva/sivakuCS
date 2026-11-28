import java.util.NoSuchElementException;
import sivaku.harness.Check;

/** Hidden tests for NumberList.removeFirst. Each public static method is one case. */
public class Harness {

    /** A list holding 1, 2, ..., n, added in order. */
    static NumberList upTo(int n) {
        NumberList list = new NumberList();
        for (int i = 1; i <= n; i++) {
            list.add(i);
        }
        return list;
    }

    static int[] contents(NumberList list) {
        int[] values = new int[list.getSize()];
        for (int i = 0; i < values.length; i++) {
            values[i] = list.get(i);
        }
        return values;
    }

    static int[] range(int from, int to) {
        int[] values = new int[to - from + 1];
        for (int i = 0; i < values.length; i++) {
            values[i] = from + i;
        }
        return values;
    }

    /** Removes from the front until the list holds `size`, checking each number removed and the capacity after each call. */
    static void removeDownTo(NumberList list, int size, int[] capacityAfter) {
        int call = 0;
        while (list.getSize() > size) {
            int expected = list.get(0);
            int before = list.getSize();
            Check.equal("removeFirst() with " + before + " numbers", expected, list.removeFirst());
            Check.equal("getSize() after removing from " + before, before - 1, list.getSize());
            Check.equal("getCapacity() after removing down to " + (before - 1), capacityAfter[call], list.getCapacity());
            call++;
        }
    }

    public static void sampleFromTheHandout() {
        NumberList list = new NumberList();
        list.add(3);
        list.add(5);
        list.add(8);
        Check.equal("removeFirst()", 3, list.removeFirst());
        Check.ints("the numbers left", new int[] {5, 8}, contents(list));
        Check.equal("getCapacity()", 10, list.getCapacity());
    }

    public static void removesInOrder() {
        NumberList list = new NumberList();
        int[] values = {7, -2, 7, 0};
        for (int v : values) {
            list.add(v);
        }
        for (int v : values) {
            Check.equal("removeFirst()", v, list.removeFirst());
        }
        Check.equal("getSize()", 0, list.getSize());
    }

    public static void emptyThrows() {
        NumberList list = new NumberList();
        Check.throwsException("removeFirst() on a new list", NoSuchElementException.class, list::removeFirst);
        Check.equal("getSize()", 0, list.getSize());
        list.add(4);
        list.removeFirst();
        Check.throwsException("removeFirst() once emptied", NoSuchElementException.class, list::removeFirst);
    }

    public static void shrinksBelowAQuarter() {
        NumberList list = upTo(21);
        Check.equal("getCapacity() with 21 numbers", 40, list.getCapacity());
        // 20 numbers down to 10 keep 40 slots (10 is a quarter of 40); 9 is fewer: 20 slots.
        removeDownTo(list, 9, new int[] {40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 20});
    }

    public static void aQuarterExactlyStays() {
        NumberList list = upTo(20);
        Check.equal("getCapacity() with 20 numbers", 20, list.getCapacity());
        removeDownTo(list, 4, new int[] {20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 10});
    }

    public static void neverBelowTen() {
        NumberList list = upTo(11);
        removeDownTo(list, 0, new int[] {20, 20, 20, 20, 20, 20, 10, 10, 10, 10, 10});
        list.add(6);
        Check.equal("getCapacity() after adding again", 10, list.getCapacity());
    }

    public static void contentsAfterShrink() {
        NumberList list = upTo(21);
        removeDownTo(list, 9, new int[] {40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 20});
        Check.ints("the numbers left, by get(i)", range(13, 21), contents(list));
    }

    public static void addAfterShrink() {
        NumberList list = upTo(21);
        removeDownTo(list, 9, new int[] {40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 20});
        for (int v = 22; v <= 32; v++) {
            list.add(v);
        }
        Check.equal("getSize() after adding 11 more", 20, list.getSize());
        Check.equal("getCapacity() after adding 11 more", 20, list.getCapacity());
        list.add(33);
        Check.equal("getCapacity() after the 21st", 40, list.getCapacity());
        Check.ints("the numbers, by get(i)", range(13, 33), contents(list));
    }

    public static void emptiedAfterShrinking() {
        NumberList list = upTo(30);
        // 29 down to 10 numbers: 40 slots; 9 to 5: 20; 4 to 0: 10.
        removeDownTo(list, 0, new int[] {40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40,
            20, 20, 20, 20, 20, 10, 10, 10, 10, 10});
        Check.throwsException("removeFirst() once emptied", NoSuchElementException.class, list::removeFirst);
        Check.equal("getCapacity()", 10, list.getCapacity());
    }
}
