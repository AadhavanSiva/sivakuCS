/** A team's score, with the points added kept on two stacks for undo and redo. */
public class Scoreboard {
    private final Stack done;
    private final Stack undone;
    private int score;

    public Scoreboard(Stack done, Stack undone) {
        this.done = done;
        this.undone = undone;
        this.score = 0;
    }

    public void add(int points) {
        while (!undone.isEmpty()) {
            undone.pop();
        }
        done.push(points);
        score = score + points;
    }

    public int undo() {
        int points = move(done, undone, "nothing to undo");
        score = score - points;
        return points;
    }

    public int redo() {
        int points = move(undone, done, "nothing to redo");
        score = score + points;
        return points;
    }

    public int getScore() {
        return score;
    }

    /** Pops the top of one stack and pushes it onto the other; throws with the message if the first is empty. */
    private static int move(Stack from, Stack to, String message) {
        if (from.isEmpty()) {
            throw new RuntimeException(message);
        }
        int top = from.pop();
        to.push(top);
        return top;
    }
}
