import sivaku.harness.Check;

/** Hidden tests for Playlist.get and Playlist.addLast: after every call, the list read from the head, and its size. */
public class Harness {

    static Playlist of(int... songs) {
        Playlist list = new Playlist();
        for (int s : songs) {
            list.addLast(s);
        }
        return list;
    }

    /** The list holds exactly these songs: toArray(), getSize() and isEmpty(). */
    static void holds(String what, Playlist list, int... expected) {
        Check.ints(what + ": toArray()", expected, list.toArray());
        Check.equal(what + ": getSize()", expected.length, list.getSize());
        Check.equal(what + ": isEmpty()", expected.length == 0, list.isEmpty());
    }

    static void gets(Playlist list, int index, int expected) {
        Check.equal("get(" + index + ")", expected, list.get(index));
    }

    static void badIndex(Playlist list, int index, int... unchanged) {
        Check.throwsException("get(" + index + ") with " + list.getSize() + " songs", IndexOutOfBoundsException.class,
                () -> list.get(index));
        holds("after get(" + index + ")", list, unchanged);
    }

    public static void sampleFromTheHandout() {
        Playlist songs = new Playlist();
        songs.addLast(31);
        songs.addLast(8);
        songs.addLast(17);
        songs.addFirst(5);
        holds("after addLast(31), addLast(8), addLast(17), addFirst(5)", songs, 5, 31, 8, 17);
        gets(songs, 0, 5);
        gets(songs, 3, 17);
    }

    public static void addLastToAnEmptyList() {
        Playlist list = new Playlist();
        list.addLast(42);
        holds("after addLast(42) on an empty list", list, 42);
        gets(list, 0, 42);
        list.addFirst(7);
        holds("then addFirst(7)", list, 7, 42);
    }

    public static void addLastKeepsOrder() {
        Playlist list = new Playlist();
        int[] songs = {3, 1, 4, 1, 5, 9};
        for (int i = 0; i < songs.length; i++) {
            list.addLast(songs[i]);
            int[] soFar = new int[i + 1];
            System.arraycopy(songs, 0, soFar, 0, i + 1);
            holds("after addLast(" + songs[i] + ")", list, soFar);
        }
    }

    public static void addLastAfterAddFirst() {
        Playlist list = new Playlist();
        list.addFirst(20);
        list.addFirst(10);
        list.addLast(30);
        holds("addFirst(20), addFirst(10), addLast(30)", list, 10, 20, 30);
        list.addFirst(0);
        list.addLast(40);
        holds("then addFirst(0), addLast(40)", list, 0, 10, 20, 30, 40);
    }

    public static void getEveryIndex() {
        Playlist list = of(11, 22, 33, 44, 55);
        for (int i = 0; i < 5; i++) {
            gets(list, i, 11 * (i + 1));
        }
        holds("after the gets", list, 11, 22, 33, 44, 55);
    }

    public static void getAtSizeThrows() {
        Playlist list = of(6, 7, 8);
        badIndex(list, 3, 6, 7, 8);
        badIndex(list, 4, 6, 7, 8);
        badIndex(list, 50, 6, 7, 8);
        gets(list, 2, 8);
    }

    public static void getNegativeThrows() {
        Playlist list = of(6, 7, 8);
        badIndex(list, -1, 6, 7, 8);
        badIndex(list, -3, 6, 7, 8);
        gets(list, 0, 6);
    }

    public static void getOnAnEmptyList() {
        Playlist list = new Playlist();
        badIndex(list, 0);
        badIndex(list, -1);
        list.addLast(9);
        gets(list, 0, 9);
        badIndex(list, 1, 9);
    }

    public static void sizeCounts() {
        Playlist list = new Playlist();
        for (int i = 1; i <= 7; i++) {
            list.addLast(i * 100);
            Check.equal("getSize() after " + i + " addLast calls", i, list.getSize());
        }
        gets(list, 6, 700);
        badIndex(list, 7, 100, 200, 300, 400, 500, 600, 700);
    }

    public static void longerList() {
        Playlist list = new Playlist();
        int[] expected = new int[60];
        for (int i = 0; i < 30; i++) {
            list.addLast(100 + i);
            list.addFirst(99 - i);
        }
        for (int i = 0; i < 60; i++) {
            expected[i] = 70 + i;
        }
        holds("after 30 of each", list, expected);
        gets(list, 0, 70);
        gets(list, 29, 99);
        gets(list, 30, 100);
        gets(list, 59, 129);
        badIndex(list, 60, expected);
    }
}
