/** A NumberStack kept on two queues: every number on main, oldest at the front; spare is used only during a call. */
public class QueueStack implements NumberStack {
    private final NumberQueue main;
    private final NumberQueue spare;

    public QueueStack(NumberQueue main, NumberQueue spare) {
        this.main = main;
        this.spare = spare;
    }

    public boolean isEmpty() {
        return false;
    }

    public void push(int value) {
    }

    public int pop() {
        return 0;
    }

    public int peek() {
        return 0;
    }
}
