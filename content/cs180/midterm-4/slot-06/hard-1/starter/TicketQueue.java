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
        return false;
    }

    public void add(int value) {
    }

    public int remove() {
        return 0;
    }

    public int peek() {
        return 0;
    }

    public int size() {
        return 0;
    }

    public void clear() {
    }
}
