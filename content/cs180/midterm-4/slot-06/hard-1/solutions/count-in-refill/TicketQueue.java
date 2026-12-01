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
        return count == 0;
    }

    public void add(int value) {
        count = count + 1;
        in.push(value);
    }

    public int remove() {
        int front = front();
        out.pop();
        count = count - 1;
        return front;
    }

    public int peek() {
        return front();
    }

    public int size() {
        return count;
    }

    public void clear() {
        while (count > 0) {
            remove();
        }
    }

    /** The front number, moved onto out if need be and left there. */
    private int front() {
        if (count == 0) {
            throw new RuntimeException("no tickets waiting");
        }
        if (out.isEmpty()) {
            while (!in.isEmpty()) {
                out.push(in.pop());
            }
        }
        int front = out.pop();
        out.push(front);
        return front;
    }
}
