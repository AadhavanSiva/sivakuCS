import sivaku.harness.Check;

/** Hidden tests for Inbox.removeAll: after every call, the number removed, the senders left (by get) and the capacity. */
public class Harness {

    static Inbox of(int... senders) {
        Inbox inbox = new Inbox();
        for (int s : senders) {
            inbox.add(s);
        }
        return inbox;
    }

    /** n messages: every one from `other` except those at the indexes where `pick` says `sender`. */
    static Inbox mixed(int n, int sender, int other, java.util.function.IntPredicate pick) {
        Inbox inbox = new Inbox();
        for (int i = 0; i < n; i++) {
            inbox.add(pick.test(i) ? sender : other + i);
        }
        return inbox;
    }

    static int[] contents(Inbox inbox) {
        int[] values = new int[inbox.getSize()];
        for (int i = 0; i < values.length; i++) {
            values[i] = inbox.get(i);
        }
        return values;
    }

    static void removes(Inbox inbox, int sender, int expected) {
        Check.equal("removeAll(" + sender + ")", expected, inbox.removeAll(sender));
    }

    static void holds(String what, Inbox inbox, int capacity, int... expected) {
        Check.ints(what + ": the senders, by get(i)", expected, contents(inbox));
        Check.equal(what + ": getSize()", expected.length, inbox.getSize());
        Check.equal(what + ": getCapacity()", capacity, inbox.getCapacity());
    }

    /** The senders other + i for each index i in the list, in order. */
    static int[] others(int other, int... indexes) {
        int[] values = new int[indexes.length];
        for (int k = 0; k < indexes.length; k++) {
            values[k] = other + indexes[k];
        }
        return values;
    }

    public static void sampleFromTheHandout() {
        Inbox inbox = of(12, 77, 30, 77, 51);
        removes(inbox, 77, 2);
        holds("after removeAll(77)", inbox, 10, 12, 30, 51);
    }

    public static void keepsTheOthersInOrder() {
        Inbox inbox = of(4, 9, 1, 4, 8, 6, 4);
        removes(inbox, 4, 3);
        holds("after removeAll(4): first, middle and last", inbox, 10, 9, 1, 8, 6);
        removes(inbox, 6, 1);
        holds("after removeAll(6)", inbox, 10, 9, 1, 8);
        inbox.add(2);
        holds("after add(2)", inbox, 10, 9, 1, 8, 2);
    }

    public static void sideBySide() {
        Inbox inbox = of(5, 5, 5, 2, 5, 5, 3, 5);
        removes(inbox, 5, 6);
        holds("after removeAll(5)", inbox, 10, 2, 3);
        Inbox pairs = of(7, 7, 1, 7, 7);
        removes(pairs, 7, 4);
        holds("after removeAll(7)", pairs, 10, 1);
    }

    public static void noneOrAll() {
        Inbox inbox = of(3, 1, 4, 1, 5);
        removes(inbox, 9, 0);
        holds("after removeAll(9), no such sender", inbox, 10, 3, 1, 4, 1, 5);
        Inbox same = of(8, 8, 8, 8);
        removes(same, 8, 4);
        holds("after removing every message", same, 10);
        removes(same, 8, 0);
        holds("after removeAll on an empty inbox", same, 10);
        same.add(6);
        holds("after add(6)", same, 10, 6);
    }

    public static void shrinksBelowAQuarter() {
        // 21 messages (40 slots); 12 of them from 99: 9 stay, fewer than a quarter of 40.
        Inbox inbox = mixed(21, 99, 100, i -> !(i % 2 == 0 && i < 18));
        Check.equal("getCapacity() with 21 messages", 40, inbox.getCapacity());
        removes(inbox, 99, 12);
        holds("after removeAll(99)", inbox, 20, others(100, 0, 2, 4, 6, 8, 10, 12, 14, 16));
    }

    public static void aQuarterExactlyStays() {
        // 21 messages (40 slots); 11 from 99: 10 stay, exactly a quarter, so 40 slots stay.
        Inbox inbox = mixed(21, 99, 100, i -> i >= 10);
        removes(inbox, 99, 11);
        holds("after removeAll(99) leaves exactly a quarter", inbox, 40, others(100, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9));
        removes(inbox, 105, 1);
        holds("then removeAll(105) leaves 9", inbox, 20, others(100, 0, 1, 2, 3, 4, 6, 7, 8, 9));
    }

    public static void shrinksOnlyOnce() {
        // 41 messages (80 slots); all but 3 from 99: 80 slots halve once, to 40, though 3 is still below a quarter.
        Inbox inbox = mixed(41, 99, 100, i -> i != 0 && i != 20 && i != 40);
        Check.equal("getCapacity() with 41 messages", 80, inbox.getCapacity());
        removes(inbox, 99, 38);
        holds("after removeAll(99)", inbox, 40, others(100, 0, 20, 40));
        // The check runs once on every call, even when nothing is removed.
        removes(inbox, 99, 0);
        holds("after removeAll(99) again, nothing removed", inbox, 20, others(100, 0, 20, 40));
        removes(inbox, 7, 0);
        holds("after removeAll(7), nothing removed", inbox, 10, others(100, 0, 20, 40));
    }

    public static void neverBelowTen() {
        // 11 messages (20 slots); 9 from 99: 2 stay; 20 halves to 10 and never further.
        Inbox inbox = mixed(11, 99, 100, i -> i != 3 && i != 8);
        removes(inbox, 99, 9);
        holds("after removeAll(99)", inbox, 10, others(100, 3, 8));
        removes(inbox, 103, 1);
        holds("after removeAll(103)", inbox, 10, others(100, 8));
        for (int k = 0; k < 10; k++) {
            inbox.add(k);
        }
        holds("after 10 adds", inbox, 20, 108, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9);
    }
}
