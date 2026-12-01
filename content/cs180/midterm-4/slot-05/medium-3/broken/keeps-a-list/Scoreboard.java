/** A team's score, with the points added kept on two stacks for undo and redo. */
public class Scoreboard {
    private final Stack done;
    private final Stack undone;
    private int score;
    private final java.util.ArrayList<Integer> log = new java.util.ArrayList<>();

    public Scoreboard(Stack done, Stack undone) {
        this.done = done;
        this.undone = undone;
        this.score = 0;
    }

    public void add(int points) {
        score += points;
        log.add(points);
        done.push(points);
        while (!undone.isEmpty()) {
            undone.pop();
        }
    }

    public int undo() {
        if (done.isEmpty()) {
            throw new RuntimeException("nothing to undo");
        }
        int points = done.pop();
        score -= points;
        undone.push(points);
        return points;
    }

    public int redo() {
        if (undone.isEmpty()) {
            throw new RuntimeException("nothing to redo");
        }
        int points = undone.pop();
        score += points;
        done.push(points);
        return points;
    }

    public int getScore() {
        return score;
    }
}
