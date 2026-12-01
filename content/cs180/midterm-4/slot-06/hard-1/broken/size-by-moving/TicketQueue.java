/** A TicketLine kept on two stacks: numbers are added onto in, and taken from out. */
public class TicketQueue implements TicketLine {
    private final Stack in;
    private final Stack out;
    private int count;

    public TicketQueue(Stack in, Stack out) {
        this.in = in;
        this.out = out;
        this.count = 0;
    }

    public boolean isEmpty() {
        return in.isEmpty() && out.isEmpty();
    }

    public void add(int value) {
        in.push(value);
        count++;
    }

    public int remove() {
        refill();
        count--;
        return out.pop();
    }

    public int peek() {
        refill();
        int front = out.pop();
        out.push(front);
        return front;
    }

    public int size() {
        int n = 0;
        while (!in.isEmpty()) {
            out.push(in.pop());
        }
        Stack keep = out;
        int[] held = new int[count];
        while (!keep.isEmpty()) {
            held[n] = keep.pop();
            n++;
        }
        for (int i = n - 1; i >= 0; i--) {
            keep.push(held[i]);
        }
        return n;
    }

    public void clear() {
        while (!in.isEmpty()) {
            in.pop();
        }
        while (!out.isEmpty()) {
            out.pop();
        }
        count = 0;
    }

    /** When out is empty, moves every number from in to out; when nothing is waiting, throws. */
    private void refill() {
        if (isEmpty()) {
            throw new RuntimeException("no tickets waiting");
        }
        if (out.isEmpty()) {
            while (!in.isEmpty()) {
                out.push(in.pop());
            }
        }
    }
}
