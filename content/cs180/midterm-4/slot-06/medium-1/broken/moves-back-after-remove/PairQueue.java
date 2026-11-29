/** A WaitingLine kept on two stacks: numbers are added onto in, and taken from out. */
public class PairQueue implements WaitingLine {
    private final Stack in;
    private final Stack out;

    public PairQueue(Stack in, Stack out) {
        this.in = in;
        this.out = out;
    }

    public boolean isEmpty() {
        return in.isEmpty() && out.isEmpty();
    }

    public void add(int value) {
        in.push(value);
    }

    public int remove() {
        refill();
        int front = out.pop();
        while (!out.isEmpty()) {
            in.push(out.pop());
        }
        return front;
    }

    public int peek() {
        refill();
        int front = out.pop();
        out.push(front);
        return front;
    }

    /** When out is empty, moves every number from in to out; when nothing is waiting, throws. */
    private void refill() {
        if (isEmpty()) {
            throw new RuntimeException("nothing is waiting");
        }
        if (out.isEmpty()) {
            while (!in.isEmpty()) {
                out.push(in.pop());
            }
        }
    }
}
