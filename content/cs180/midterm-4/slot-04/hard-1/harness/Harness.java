import sivaku.harness.Check;

/** Hidden tests for BeadChain.removeAll: after every call, the chain read forwards and backwards, and its size. */
public class Harness {

    static BeadChain of(int... colours) {
        BeadChain chain = new BeadChain();
        for (int c : colours) {
            chain.addLast(c);
        }
        return chain;
    }

    /** The chain holds exactly these colours: forwards, backwards, getSize() and isEmpty(). */
    static void holds(String what, BeadChain chain, int... expected) {
        Check.bothWays(what, expected, chain.toArray(), chain.toArrayBackwards());
        Check.equal(what + ": getSize()", expected.length, chain.getSize());
        Check.equal(what + ": isEmpty()", expected.length == 0, chain.isEmpty());
    }

    static void removes(BeadChain chain, int colour, int expected) {
        Check.equal("removeAll(" + colour + ")", expected, chain.removeAll(colour));
    }

    public static void sampleFromTheHandout() {
        BeadChain chain = of(4, 7, 2, 7, 5);
        removes(chain, 7, 2);
        holds("after removeAll(7)", chain, 4, 2, 5);
    }

    public static void fromTheMiddle() {
        BeadChain chain = of(1, 2, 3, 4, 5);
        removes(chain, 3, 1);
        holds("after removeAll(3)", chain, 1, 2, 4, 5);
        removes(chain, 2, 1);
        holds("after removeAll(2)", chain, 1, 4, 5);
    }

    public static void atTheHead() {
        BeadChain chain = of(6, 6, 8, 9);
        removes(chain, 6, 2);
        holds("after removeAll(6) at the head", chain, 8, 9);
        chain.addFirst(5);
        holds("then addFirst(5)", chain, 5, 8, 9);
    }

    public static void atTheTail() {
        BeadChain chain = of(1, 3, 9, 9);
        removes(chain, 9, 2);
        holds("after removeAll(9) at the tail", chain, 1, 3);
        chain.addLast(4);
        holds("then addLast(4)", chain, 1, 3, 4);
    }

    public static void sideBySide() {
        BeadChain chain = of(2, 5, 5, 5, 3, 5, 5, 4);
        removes(chain, 5, 5);
        holds("after removeAll(5)", chain, 2, 3, 4);
        BeadChain ends = of(7, 1, 7, 7, 2, 7);
        removes(ends, 7, 4);
        holds("after removeAll(7) at both ends and between", ends, 1, 2);
    }

    public static void everyBead() {
        BeadChain chain = of(3, 3, 3);
        removes(chain, 3, 3);
        holds("after removing every bead", chain);
        chain.addLast(8);
        holds("then addLast(8)", chain, 8);
        chain.addFirst(6);
        holds("then addFirst(6)", chain, 6, 8);
        BeadChain one = of(4);
        removes(one, 4, 1);
        holds("after removing the only bead", one);
        one.addFirst(2);
        holds("then addFirst(2)", one, 2);
    }

    public static void noneMatch() {
        BeadChain chain = of(1, 2, 3);
        removes(chain, 9, 0);
        holds("after removeAll(9), no such colour", chain, 1, 2, 3);
        removes(chain, 2, 1);
        holds("then removeAll(2)", chain, 1, 3);
        BeadChain empty = new BeadChain();
        removes(empty, 1, 0);
        holds("after removeAll on an empty chain", empty);
        empty.addLast(5);
        holds("then addLast(5)", empty, 5);
    }

    public static void endsStillWork() {
        BeadChain chain = of(9, 1, 2, 9);
        removes(chain, 9, 2);
        holds("after removing both ends", chain, 1, 2);
        chain.addFirst(0);
        chain.addLast(3);
        holds("then addFirst(0) and addLast(3)", chain, 0, 1, 2, 3);
        removes(chain, 0, 1);
        removes(chain, 3, 1);
        chain.addLast(4);
        chain.addFirst(-1);
        holds("after removing the new ends and adding again", chain, -1, 1, 2, 4);
    }

    public static void sizeKeepsCount() {
        BeadChain chain = of(1, 2, 1, 2, 1, 2, 1);
        removes(chain, 2, 3);
        Check.equal("getSize() after removeAll(2)", 4, chain.getSize());
        removes(chain, 1, 4);
        Check.equal("getSize() after removeAll(1)", 0, chain.getSize());
        Check.equal("isEmpty()", true, chain.isEmpty());
    }

    public static void longerChain() {
        BeadChain chain = new BeadChain();
        for (int i = 0; i < 60; i++) {
            chain.addLast(i % 4);
        }
        removes(chain, 0, 15);
        removes(chain, 3, 15);
        int[] left = new int[30];
        for (int i = 0; i < 30; i++) {
            left[i] = 1 + i % 2;
        }
        holds("after removing colours 0 and 3", chain, left);
        removes(chain, 1, 15);
        int[] twos = new int[15];
        java.util.Arrays.fill(twos, 2);
        holds("after removing colour 1", chain, twos);
    }
}
