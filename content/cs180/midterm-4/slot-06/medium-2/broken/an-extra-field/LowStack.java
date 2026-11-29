/** A MinStack kept on two stacks: values holds every number, lows the smallest so far. */
public class LowStack implements MinStack {
    private final Stack values;
    private final Stack lows;
    private int count;

    public LowStack(Stack values, Stack lows) {
        this.values = values;
        this.lows = lows;
    }

    public void push(int value) {
        count++;
        values.push(value);
        if (lows.isEmpty()) {
            lows.push(value);
            return;
        }
        int low = lows.pop();
        lows.push(low);
        if (value <= low) {
            lows.push(value);
        }
    }

    public int pop() {
        if (values.isEmpty()) {
            throw new RuntimeException("the stack is empty");
        }
        count--;
        int value = values.pop();
        int low = lows.pop();
        if (value != low) {
            lows.push(low);
        }
        return value;
    }

    public int min() {
        if (lows.isEmpty()) {
            throw new RuntimeException("the stack is empty");
        }
        int low = lows.pop();
        lows.push(low);
        return low;
    }

    public boolean isEmpty() {
        return count == 0;
    }
}
