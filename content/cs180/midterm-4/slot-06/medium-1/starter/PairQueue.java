/** A WaitingLine kept on two stacks: numbers are added onto in, and taken from out. */
public class PairQueue implements WaitingLine {
    private final Stack in;
    private final Stack out;

    public PairQueue(Stack in, Stack out) {
        this.in = in;
        this.out = out;
    }

    public boolean isEmpty() {
        return true;
    }

    public void add(int value) {
    }

    public int remove() {
        return 0;
    }

    public int peek() {
        return 0;
    }
}
