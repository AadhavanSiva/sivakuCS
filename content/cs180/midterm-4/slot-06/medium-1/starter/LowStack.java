/** A MinStack kept on two stacks: values holds every number, lows the smallest so far. */
public class LowStack implements MinStack {
    private final Stack values;
    private final Stack lows;

    public LowStack(Stack values, Stack lows) {
        this.values = values;
        this.lows = lows;
    }

    public void push(int value) {
    }

    public int pop() {
        return 0;
    }

    public int min() {
        return 0;
    }

    public boolean isEmpty() {
        return true;
    }
}
