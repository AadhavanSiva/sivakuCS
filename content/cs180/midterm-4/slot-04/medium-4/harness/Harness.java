import sivaku.harness.Check;

/** Hidden tests for Waitlist.remove: after every call, the value returned, the list read forwards and backwards, and its size. */
public class Harness {

    static Waitlist of(int... tickets) {
        Waitlist list = new Waitlist();
        for (int t : tickets) {
            list.addLast(t);
        }
        return list;
    }

    /** The list holds exactly these tickets: forwards, backwards, getSize() and isEmpty(). */
    static void holds(String what, Waitlist list, int... expected) {
        Check.bothWays(what, expected, list.toArray(), list.toArrayBackwards());
        Check.equal(what + ": getSize()", expected.length, list.getSize());
        Check.equal(what + ": isEmpty()", expected.length == 0, list.isEmpty());
    }

    static void removes(Waitlist list, int ticket, boolean expected) {
        Check.equal("remove(" + ticket + ")", expected, list.remove(ticket));
    }

    public static void sampleFromTheHandout() {
        Waitlist list = of(301, 318, 322);
        removes(list, 318, true);
        removes(list, 400, false);
        holds("after remove(318) and remove(400)", list, 301, 322);
    }

    public static void fromTheMiddle() {
        Waitlist list = of(1, 2, 3, 4, 5);
        removes(list, 3, true);
        holds("after remove(3)", list, 1, 2, 4, 5);
        removes(list, 4, true);
        holds("after remove(4)", list, 1, 2, 5);
    }

    public static void theHead() {
        Waitlist list = of(6, 7, 8);
        removes(list, 6, true);
        holds("after removing the head", list, 7, 8);
        list.addFirst(5);
        holds("then addFirst(5)", list, 5, 7, 8);
    }

    public static void theTail() {
        Waitlist list = of(6, 7, 8);
        removes(list, 8, true);
        holds("after removing the tail", list, 6, 7);
        list.addLast(9);
        holds("then addLast(9)", list, 6, 7, 9);
    }

    public static void theOnlyTicket() {
        Waitlist list = of(4);
        removes(list, 4, true);
        holds("after removing the only ticket", list);
        list.addLast(3);
        list.addFirst(2);
        holds("then addLast(3) and addFirst(2)", list, 2, 3);
    }

    public static void firstOccurrenceOnly() {
        Waitlist list = of(5, 9, 5, 9, 5);
        removes(list, 9, true);
        holds("after remove(9)", list, 5, 5, 9, 5);
        removes(list, 5, true);
        holds("after remove(5)", list, 5, 9, 5);
        removes(list, 5, true);
        holds("after remove(5) again", list, 9, 5);
    }

    public static void notFoundChangesNothing() {
        Waitlist list = of(1, 2, 3);
        removes(list, 4, false);
        holds("after remove(4), no such ticket", list, 1, 2, 3);
        removes(list, 0, false);
        holds("after remove(0)", list, 1, 2, 3);
        removes(list, 2, true);
        removes(list, 2, false);
        holds("after removing 2, then remove(2) again", list, 1, 3);
    }

    public static void emptyList() {
        Waitlist list = new Waitlist();
        removes(list, 1, false);
        holds("after remove on an empty list", list);
        list.addLast(1);
        removes(list, 1, true);
        removes(list, 1, false);
        holds("emptied again", list);
    }

    public static void endsStillWork() {
        Waitlist list = of(9, 1, 2, 9);
        removes(list, 9, true);
        holds("after removing the head 9", list, 1, 2, 9);
        removes(list, 9, true);
        holds("after removing the tail 9", list, 1, 2);
        list.addFirst(0);
        list.addLast(3);
        holds("then addFirst(0) and addLast(3)", list, 0, 1, 2, 3);
    }

    public static void longerList() {
        Waitlist list = new Waitlist();
        for (int i = 0; i < 50; i++) {
            list.addLast(i % 10);
        }
        for (int v = 0; v < 10; v++) {
            removes(list, v, true);
        }
        int[] left = new int[40];
        for (int i = 0; i < 40; i++) {
            left[i] = i % 10;
        }
        holds("after removing the first of each", list, left);
        removes(list, 10, false);
        Check.equal("getSize() at the end", 40, list.getSize());
    }
}
