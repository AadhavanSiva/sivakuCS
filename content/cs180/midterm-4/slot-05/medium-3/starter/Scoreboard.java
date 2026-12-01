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
    }

    public int undo() {
        return 0;
    }

    public int redo() {
        return 0;
    }

    public int getScore() {
        return score;
    }
}
