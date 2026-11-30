import sivaku.harness.Check;

/**
 * Hidden tests for StopList.set and indexOf: after every set, the list read
 * forwards and backwards, and its size; then head and tail are checked by
 * adding at both ends, which uses them.
 */
public class Harness {

    static StopList of(int... stops) {
        StopList list = new StopList();
        for (int s : stops) {
            list.addLast(s);
        }
        return list;
    }

    /** The list holds exactly these stops: forwards, backwards and getSize(). */
    static void holds(String what, StopList list, int... expected) {
        Check.bothWays(what, expected, list.toArray(), list.toArrayBackwards());
        Check.equal(what + ": getSize()", expected.length, list.getSize());
        Check.equal(what + ": isEmpty()", expected.length == 0, list.isEmpty());
    }

    static void sets(StopList list, int index, int stop, int was) {
        Check.equal("set(" + index + ", " + stop + ")", was, list.set(index, stop));
    }

    static void found(StopList list, int stop, int index) {
        Check.equal("indexOf(" + stop + ")", index, list.indexOf(stop));
    }

    /** head and tail still lead into the list: add at both ends and read it again. */
    static void endsStillWork(String what, StopList list, int... expected) {
        list.addFirst(1);
        list.addLast(99);
        int[] grown = new int[expected.length + 2];
        grown[0] = 1;
        System.arraycopy(expected, 0, grown, 1, expected.length);
        grown[grown.length - 1] = 99;
        holds(what + ", then addFirst(1) and addLast(99)", list, grown);
    }

    public static void sampleFromTheHandout() {
        StopList list = of(12, 31, 58);
        sets(list, 1, 40, 31);
        holds("after set(1, 40)", list, 12, 40, 58);
        found(list, 58, 2);
        found(list, 31, -1);
    }

    public static void setInTheMiddle() {
        StopList list = of(5, 6, 7, 8, 9);
        sets(list, 2, 70, 7);
        holds("after set(2, 70)", list, 5, 6, 70, 8, 9);
        sets(list, 3, 80, 8);
        holds("then set(3, 80)", list, 5, 6, 70, 80, 9);
        endsStillWork("after setting in the middle", list, 5, 6, 70, 80, 9);
    }

    public static void setTheHead() {
        StopList list = of(21, 22, 23);
        sets(list, 0, 20, 21);
        holds("after set(0, 20)", list, 20, 22, 23);
        endsStillWork("after setting the head", list, 20, 22, 23);
    }

    public static void setTheTail() {
        StopList list = of(21, 22, 23);
        sets(list, 2, 24, 23);
        holds("after set(2, 24)", list, 21, 22, 24);
        endsStillWork("after setting the tail", list, 21, 22, 24);
    }

    public static void setTheOnlyStop() {
        StopList list = of(4);
        sets(list, 0, 44, 4);
        holds("after set(0, 44) on a one-stop route", list, 44);
        endsStillWork("after setting the only stop", list, 44);
    }

    public static void badIndexChangesNothing() {
        StopList list = of(3, 1, 4);
        for (int index : new int[] {3, -1, 4, 50}) {
            Check.throwsException("set(" + index + ", 9) with 3 stops", IndexOutOfBoundsException.class, () -> list.set(index, 9));
            holds("after set(" + index + ", 9)", list, 3, 1, 4);
        }
        StopList empty = new StopList();
        Check.throwsException("set(0, 9) on an empty route", IndexOutOfBoundsException.class, () -> empty.set(0, 9));
        holds("the empty route after set(0, 9)", empty);
    }

    public static void indexOfFindsTheFirst() {
        StopList list = of(8, 3, 8, 5, 3, 6);
        found(list, 8, 0);
        found(list, 3, 1);
        found(list, 5, 3);
        found(list, 6, 5);
        holds("after indexOf", list, 8, 3, 8, 5, 3, 6);
    }

    public static void indexOfMissing() {
        StopList list = of(10, 20, 30);
        found(list, 15, -1);
        found(list, 0, -1);
        found(list, 3, -1);
        found(new StopList(), 0, -1);
        found(new StopList(), 7, -1);
    }

    public static void setThenIndexOf() {
        StopList list = of(2, 7, 2, 9);
        sets(list, 0, 5, 2);
        found(list, 2, 2);
        found(list, 5, 0);
        sets(list, 2, 7, 2);
        found(list, 2, -1);
        found(list, 7, 1);
        sets(list, 3, 2, 9);
        found(list, 2, 3);
        found(list, 9, -1);
        holds("after three sets", list, 5, 7, 7, 2);
    }

    public static void longerRoute() {
        int[] stops = new int[12];
        StopList list = new StopList();
        for (int i = 0; i < stops.length; i++) {
            stops[i] = 100 + i;
            list.addLast(stops[i]);
        }
        int[] order = {11, 0, 6, 5, 11, 1, 10, 0};
        for (int k = 0; k < order.length; k++) {
            int index = order[k];
            int stop = 200 + k;
            sets(list, index, stop, stops[index]);
            stops[index] = stop;
            holds("after set(" + index + ", " + stop + ")", list, stops);
        }
        found(list, 207, 0);
        found(list, 204, 11);
        found(list, 103, 3);
        found(list, 100, -1);
        endsStillWork("after eight sets", list, stops);
    }
}
