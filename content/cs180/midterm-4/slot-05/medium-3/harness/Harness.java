import java.util.ArrayList;
import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.Fields;

/**
 * Hidden tests for Scoreboard on two instrumented stacks: after each call,
 * the value returned, the score and what each stack holds. Each public static method is one case.
 */
public class Harness {

    final List<String> log = new ArrayList<>();
    final TestStack done = new TestStack("done", log);
    final TestStack undone = new TestStack("undone", log);
    final Scoreboard board = new Scoreboard(done, undone);

    /** The score, and both stacks bottom first. */
    void holds(String what, int score, int[] doneHolds, int[] undoneHolds) {
        Check.equal(what + ": getScore()", score, board.getScore());
        done.recording.checkHolds(what, doneHolds);
        undone.recording.checkHolds(what, undoneHolds);
    }

    void add(int... points) {
        for (int p : points) {
            board.add(p);
        }
    }

    void undoes(int expected) {
        Check.equal("undo()", expected, board.undo());
    }

    void redoes(int expected) {
        Check.equal("redo()", expected, board.redo());
    }

    void nothing(String what, Check.Action code, String message) {
        RuntimeException e = Check.throwsException(what, RuntimeException.class, code);
        Check.equal(what + ": the exception's message", message, e.getMessage());
    }

    static int[] of(int... numbers) {
        return numbers;
    }

    public static void sampleFromTheHandout() {
        Harness h = new Harness();
        h.add(3, 2, 6);
        Check.equal("getScore()", 11, h.board.getScore());
        h.undoes(6);
        h.undoes(2);
        Check.equal("getScore() after two undos", 3, h.board.getScore());
        h.redoes(2);
        Check.equal("getScore() after redo()", 5, h.board.getScore());
    }

    public static void addKeepsHistory() {
        Harness h = new Harness();
        h.holds("a new scoreboard", 0, of(), of());
        h.add(4);
        h.holds("after add(4)", 4, of(4), of());
        h.add(1, 7);
        h.holds("after add(1), add(7)", 12, of(4, 1, 7), of());
    }

    public static void undoLatestFirst() {
        Harness h = new Harness();
        h.add(5, 10, 20);
        h.undoes(20);
        h.holds("after one undo()", 15, of(5, 10), of(20));
        h.undoes(10);
        h.undoes(5);
        h.holds("after three", 0, of(), of(20, 10, 5));
    }

    public static void redoLatestUndoFirst() {
        Harness h = new Harness();
        h.add(5, 10, 20);
        h.undoes(20);
        h.undoes(10);
        h.redoes(10);
        h.holds("after redo()", 15, of(5, 10), of(20));
        h.redoes(20);
        h.holds("after redo() again", 35, of(5, 10, 20), of());
    }

    public static void addForgetsRedo() {
        Harness h = new Harness();
        h.add(1, 2, 3);
        h.undoes(3);
        h.undoes(2);
        h.add(9);
        h.holds("after undoing twice, then add(9)", 10, of(1, 9), of());
        h.nothing("redo() after add", h.board::redo, "nothing to redo");
        h.holds("after the failed redo()", 10, of(1, 9), of());
    }

    public static void nothingToUndo() {
        Harness h = new Harness();
        h.nothing("undo() on a new scoreboard", h.board::undo, "nothing to undo");
        h.holds("after the failed undo()", 0, of(), of());
        h.add(8);
        h.undoes(8);
        h.nothing("undo() once all is undone", h.board::undo, "nothing to undo");
        h.holds("after the failed undo()", 0, of(), of(8));
        h.redoes(8);
        h.holds("then redo()", 8, of(8), of());
    }

    public static void nothingToRedo() {
        Harness h = new Harness();
        h.nothing("redo() on a new scoreboard", h.board::redo, "nothing to redo");
        h.add(4, 6);
        h.nothing("redo() with nothing undone", h.board::redo, "nothing to redo");
        h.holds("after the failed redo()", 10, of(4, 6), of());
        h.undoes(6);
        h.redoes(6);
        h.nothing("redo() once all is redone", h.board::redo, "nothing to redo");
        h.holds("at the end", 10, of(4, 6), of());
    }

    public static void negativePoints() {
        Harness h = new Harness();
        h.add(10, -3, 5);
        h.holds("with a penalty", 12, of(10, -3, 5), of());
        h.undoes(5);
        h.undoes(-3);
        h.holds("after undoing the penalty", 10, of(10), of(5, -3));
        h.redoes(-3);
        h.holds("after redoing it", 7, of(10, -3), of(5));
    }

    public static void onlyTheseFields() {
        Fields.only(Scoreboard.class, "done", "undone", "score");
        Harness h = new Harness();
        h.add(2, 3);
        h.undoes(3);
        h.holds("after add(2), add(3), undo()", 2, of(2), of(3));
    }

    public static void longerGame() {
        Harness h = new Harness();
        for (int i = 1; i <= 10; i++) {
            h.add(i);
        }
        for (int i = 10; i >= 6; i--) {
            h.undoes(i);
        }
        h.holds("after 10 adds and 5 undos", 15, of(1, 2, 3, 4, 5), of(10, 9, 8, 7, 6));
        h.redoes(6);
        h.redoes(7);
        h.add(100);
        h.holds("after 2 redos and add(100)", 128, of(1, 2, 3, 4, 5, 6, 7, 100), of());
        h.undoes(100);
        h.undoes(7);
        h.redoes(7);
        h.holds("at the end", 28, of(1, 2, 3, 4, 5, 6, 7), of(100));
    }
}
