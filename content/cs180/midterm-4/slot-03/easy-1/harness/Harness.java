import java.util.NoSuchElementException;
import sivaku.harness.Check;

/** Hidden tests for Scorecard.removeLast. Each public static method is one case. */
public class Harness {

    static Scorecard of(int... scores) {
        Scorecard card = new Scorecard();
        for (int s : scores) {
            card.add(s);
        }
        return card;
    }

    /** A scorecard holding 1, 2, ..., n, added in order. */
    static Scorecard upTo(int n) {
        Scorecard card = new Scorecard();
        for (int i = 1; i <= n; i++) {
            card.add(i);
        }
        return card;
    }

    static int[] contents(Scorecard card) {
        int[] values = new int[card.getSize()];
        for (int i = 0; i < values.length; i++) {
            values[i] = card.get(i);
        }
        return values;
    }

    static int[] range(int from, int to) {
        int[] values = new int[Math.max(0, to - from + 1)];
        for (int i = 0; i < values.length; i++) {
            values[i] = from + i;
        }
        return values;
    }

    static void removes(Scorecard card, int expected) {
        int before = card.getSize();
        Check.equal("removeLast() with " + before + " scores", expected, card.removeLast());
        Check.equal("getSize() after removing from " + before, before - 1, card.getSize());
    }

    static void emptyThrows(String what, Scorecard card) {
        int capacity = card.getCapacity();
        Check.throwsException(what, NoSuchElementException.class, card::removeLast);
        Check.equal(what + ": getSize() after", 0, card.getSize());
        Check.equal(what + ": getCapacity() after", capacity, card.getCapacity());
    }

    public static void sampleFromTheHandout() {
        Scorecard card = of(10, 25, 40);
        removes(card, 40);
        removes(card, 25);
        Check.ints("the scores left", new int[] {10}, contents(card));
        Check.equal("getCapacity()", 10, card.getCapacity());
        card.add(30);
        Check.ints("after add(30)", new int[] {10, 30}, contents(card));
        removes(card, 30);
        removes(card, 10);
        emptyThrows("removeLast() once emptied", card);
    }

    public static void removesFromTheEnd() {
        Scorecard card = of(7, -3, 7, 0, 12);
        removes(card, 12);
        Check.ints("after one removal", new int[] {7, -3, 7, 0}, contents(card));
        removes(card, 0);
        removes(card, 7);
        Check.ints("after three removals", new int[] {7, -3}, contents(card));
    }

    public static void emptyThrows() {
        emptyThrows("removeLast() on a new scorecard", new Scorecard());
        Scorecard card = new Scorecard();
        emptyThrows("removeLast() on a new scorecard, again", card);
        emptyThrows("and a third time", card);
        card.add(5);
        Check.ints("adding after the exceptions", new int[] {5}, contents(card));
    }

    public static void emptiedThenThrows() {
        Scorecard card = of(8);
        removes(card, 8);
        emptyThrows("removeLast() once emptied", card);
        card.add(4);
        card.add(6);
        removes(card, 6);
        removes(card, 4);
        emptyThrows("removeLast() once emptied again", card);
    }

    public static void sizeAfterEach() {
        Scorecard card = upTo(9);
        for (int n = 9; n >= 1; n--) {
            removes(card, n);
            Check.ints("the scores left", range(1, n - 1), contents(card));
        }
    }

    public static void capacityStays() {
        Scorecard card = upTo(33);
        Check.equal("getCapacity() with 33 scores", 40, card.getCapacity());
        for (int n = 33; n >= 1; n--) {
            removes(card, n);
            Check.equal("getCapacity() with " + (n - 1) + " scores left", 40, card.getCapacity());
        }
        emptyThrows("removeLast() once emptied", card);
    }

    public static void addAfterRemoving() {
        Scorecard card = of(1, 2, 3, 4);
        removes(card, 4);
        removes(card, 3);
        card.add(9);
        card.add(8);
        Check.ints("after adding 9 and 8", new int[] {1, 2, 9, 8}, contents(card));
        removes(card, 8);
        Check.ints("after removing again", new int[] {1, 2, 9}, contents(card));
        Check.equal("getCapacity()", 10, card.getCapacity());
    }

    public static void afterGrowing() {
        Scorecard card = upTo(20);
        Check.equal("getCapacity() with 20 scores", 20, card.getCapacity());
        removes(card, 20);
        removes(card, 19);
        Check.ints("after removing from a full array", range(1, 18), contents(card));
        for (int v = 19; v <= 21; v++) {
            card.add(v * 10);
        }
        Check.equal("getCapacity() after adding 3", 40, card.getCapacity());
        removes(card, 210);
        Check.equal("getSize()", 20, card.getSize());
        Check.equal("get(19)", 200, card.get(19));
        Check.equal("get(18)", 190, card.get(18));
    }
}
