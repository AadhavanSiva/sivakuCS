import sivaku.harness.Check;

/** Hidden tests for TwoWayList.remove: after every call, the list read forwards and backwards, and its size. */
public class Harness {

    static TwoWayList of(int... values) {
        TwoWayList list = new TwoWayList();
        for (int v : values) {
            list.addLast(v);
        }
        return list;
    }

    /** The list holds exactly these numbers: forwards, backwards and getSize(). */
    static void holds(String what, TwoWayList list, int... expected) {
        Check.bothWays(what, expected, list.toArray(), list.toArrayBackwards());
        Check.equal(what + ": getSize()", expected.length, list.getSize());
        Check.equal(what + ": isEmpty()", expected.length == 0, list.isEmpty());
    }

    static void removes(TwoWayList list, int index, int expected) {
        Check.equal("remove(" + index + ")", expected, list.remove(index));
    }

    public static void sampleFromTheHandout() {
        TwoWayList list = of(4, 9, 2);
        removes(list, 1, 9);
        holds("after remove(1)", list, 4, 2);
    }

    public static void fromTheMiddle() {
        TwoWayList list = of(10, 20, 30, 40, 50);
        removes(list, 2, 30);
        holds("after remove(2)", list, 10, 20, 40, 50);
    }

    public static void theHead() {
        TwoWayList list = of(6, 7, 8);
        removes(list, 0, 6);
        holds("after remove(0)", list, 7, 8);
        list.addFirst(5);
        holds("after addFirst(5)", list, 5, 7, 8);
    }

    public static void theTail() {
        TwoWayList list = of(6, 7, 8);
        removes(list, 2, 8);
        holds("after remove(2)", list, 6, 7);
        list.addLast(9);
        holds("after addLast(9)", list, 6, 7, 9);
    }

    public static void theOnlyNode() {
        TwoWayList list = of(7);
        removes(list, 0, 7);
        holds("after removing the only node", list);
        list.addLast(3);
        holds("after addLast(3) on the emptied list", list, 3);
        list.addFirst(1);
        holds("then addFirst(1)", list, 1, 3);
    }

    public static void oneAfterAnother() {
        TwoWayList list = of(1, 2, 3, 4, 5, 6);
        removes(list, 1, 2);
        holds("after remove(1)", list, 1, 3, 4, 5, 6);
        removes(list, 3, 5);
        holds("then remove(3)", list, 1, 3, 4, 6);
        removes(list, 1, 3);
        holds("then remove(1)", list, 1, 4, 6);
        removes(list, 1, 4);
        holds("then remove(1)", list, 1, 6);
    }

    public static void badIndexChangesNothing() {
        TwoWayList list = of(3, 1, 4);
        Check.throwsException("remove(3) with 3 numbers", IndexOutOfBoundsException.class, () -> list.remove(3));
        holds("after remove(3)", list, 3, 1, 4);
        Check.throwsException("remove(-1)", IndexOutOfBoundsException.class, () -> list.remove(-1));
        holds("after remove(-1)", list, 3, 1, 4);
        Check.throwsException("remove(7)", IndexOutOfBoundsException.class, () -> list.remove(7));
        holds("after remove(7)", list, 3, 1, 4);
    }

    public static void emptyList() {
        TwoWayList list = new TwoWayList();
        Check.throwsException("remove(0) on an empty list", IndexOutOfBoundsException.class, () -> list.remove(0));
        holds("after remove(0)", list);
    }

    public static void sizeKeepsCount() {
        TwoWayList list = of(5, 5, 5);
        list.addFirst(5);
        removes(list, 3, 5);
        removes(list, 0, 5);
        Check.equal("getSize() after two removals from four", 2, list.getSize());
        removes(list, 1, 5);
        removes(list, 0, 5);
        holds("after removing all four", list);
    }

    public static void farIndexes() {
        TwoWayList list = of(0, 1, 2, 3, 4, 5, 6, 7, 8, 9);
        removes(list, 7, 7);
        holds("after remove(7)", list, 0, 1, 2, 3, 4, 5, 6, 8, 9);
        removes(list, 8, 9);
        holds("then remove(8)", list, 0, 1, 2, 3, 4, 5, 6, 8);
        removes(list, 6, 6);
        holds("then remove(6)", list, 0, 1, 2, 3, 4, 5, 8);
    }
}
