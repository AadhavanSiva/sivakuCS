import sivaku.harness.Check;

/** Hidden tests for Train.addAfter: after every call, the value returned, the train read forwards and backwards, and its size. */
public class Harness {

    static Train of(int... carriages) {
        Train train = new Train();
        for (int c : carriages) {
            train.addLast(c);
        }
        return train;
    }

    /** The train holds exactly these carriages: forwards, backwards, getSize() and isEmpty(). */
    static void holds(String what, Train train, int... expected) {
        Check.bothWays(what, expected, train.toArray(), train.toArrayBackwards());
        Check.equal(what + ": getSize()", expected.length, train.getSize());
        Check.equal(what + ": isEmpty()", expected.length == 0, train.isEmpty());
    }

    static void adds(Train train, int carriage, int newCarriage, boolean expected) {
        Check.equal("addAfter(" + carriage + ", " + newCarriage + ")", expected, train.addAfter(carriage, newCarriage));
    }

    public static void sampleFromTheHandout() {
        Train train = of(11, 23, 35);
        adds(train, 23, 29, true);
        holds("after addAfter(23, 29)", train, 11, 23, 29, 35);
    }

    public static void inTheMiddle() {
        Train train = of(1, 2, 3, 4);
        adds(train, 3, 30, true);
        holds("after addAfter(3, 30)", train, 1, 2, 3, 30, 4);
        adds(train, 30, 31, true);
        holds("after addAfter(30, 31)", train, 1, 2, 3, 30, 31, 4);
    }

    public static void afterTheHead() {
        Train train = of(5, 6, 7);
        adds(train, 5, 50, true);
        holds("after addAfter(5, 50)", train, 5, 50, 6, 7);
        train.addFirst(4);
        holds("then addFirst(4)", train, 4, 5, 50, 6, 7);
    }

    public static void afterTheTail() {
        Train train = of(5, 6, 7);
        adds(train, 7, 8, true);
        holds("after addAfter(7, 8), a new tail", train, 5, 6, 7, 8);
        train.addLast(9);
        holds("then addLast(9)", train, 5, 6, 7, 8, 9);
        adds(train, 9, 10, true);
        holds("after addAfter(9, 10)", train, 5, 6, 7, 8, 9, 10);
    }

    public static void afterTheOnlyCarriage() {
        Train train = of(1);
        adds(train, 1, 2, true);
        holds("after addAfter(1, 2) on a train of one", train, 1, 2);
        train.addLast(3);
        train.addFirst(0);
        holds("then addLast(3) and addFirst(0)", train, 0, 1, 2, 3);
    }

    public static void afterTheFirstMatch() {
        Train train = of(4, 8, 4, 8);
        adds(train, 8, 9, true);
        holds("after addAfter(8, 9)", train, 4, 8, 9, 4, 8);
        adds(train, 4, 6, true);
        holds("after addAfter(4, 6)", train, 4, 6, 8, 9, 4, 8);
        adds(train, 2, 2, false);
        adds(train, 6, 6, true);
        holds("after addAfter(6, 6)", train, 4, 6, 6, 8, 9, 4, 8);
    }

    public static void notFoundChangesNothing() {
        Train train = of(1, 2, 3);
        adds(train, 4, 5, false);
        holds("after addAfter(4, 5), no such carriage", train, 1, 2, 3);
        adds(train, 0, 1, false);
        holds("after addAfter(0, 1)", train, 1, 2, 3);
        adds(train, 3, 4, true);
        holds("then addAfter(3, 4)", train, 1, 2, 3, 4);
    }

    public static void emptyTrain() {
        Train train = new Train();
        adds(train, 1, 2, false);
        holds("after addAfter on an empty train", train);
        train.addLast(1);
        adds(train, 1, 2, true);
        holds("then addLast(1) and addAfter(1, 2)", train, 1, 2);
    }

    public static void endsStillWork() {
        Train train = of(2, 4);
        adds(train, 4, 5, true);
        adds(train, 2, 3, true);
        holds("after two addAfter calls", train, 2, 3, 4, 5);
        train.addFirst(1);
        train.addLast(6);
        holds("then addFirst(1) and addLast(6)", train, 1, 2, 3, 4, 5, 6);
    }

    public static void longerTrain() {
        Train train = of(0);
        int[] expected = new int[41];
        for (int i = 1; i <= 40; i++) {
            adds(train, i - 1, i, true);
        }
        for (int i = 0; i <= 40; i++) {
            expected[i] = i;
        }
        holds("after 40 calls, each after the newest", train, expected);
        adds(train, 20, 99, true);
        Check.equal("getSize()", 42, train.getSize());
        Check.equal("the carriage after 20", 99, train.toArray()[21]);
        Check.equal("the carriage before 21, read backwards", 99, train.toArrayBackwards()[20]);
    }
}
