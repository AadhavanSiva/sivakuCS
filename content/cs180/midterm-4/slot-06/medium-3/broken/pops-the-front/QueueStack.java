/** A NumberStack kept on two queues: every number on main, oldest at the front; spare is used only during a call. */
public class QueueStack implements NumberStack {
    private final NumberQueue main;
    private final NumberQueue spare;

    public QueueStack(NumberQueue main, NumberQueue spare) {
        this.main = main;
        this.spare = spare;
    }

    public boolean isEmpty() {
        return main.isEmpty();
    }

    public void push(int value) {
        main.add(value);
    }

    public int pop() {
        if (main.isEmpty()) {
            throw new RuntimeException("the stack is empty");
        }
        return main.remove();
    }

    public int peek() {
        int last = takeLast();
        moveBack();
        main.add(last);
        return last;
    }

    /** Moves every number but the last from main to spare, and returns the last, now off both queues. */
    private int takeLast() {
        if (main.isEmpty()) {
            throw new RuntimeException("the stack is empty");
        }
        int value = main.remove();
        while (!main.isEmpty()) {
            spare.add(value);
            value = main.remove();
        }
        return value;
    }

    /** Moves every number from spare back to main. */
    private void moveBack() {
        while (!spare.isEmpty()) {
            main.add(spare.remove());
        }
    }
}
