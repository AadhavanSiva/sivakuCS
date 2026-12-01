/** A NumberStack kept on two queues: every number on main, oldest at the front; spare is used only during a call. */
public class QueueStack implements NumberStack {
    private final NumberQueue main;
    private final NumberQueue spare;

    public QueueStack(NumberQueue main, NumberQueue spare) {
        this.main = main;
        this.spare = spare;
    }

    public boolean isEmpty() {
        return main.isEmpty() && spare.isEmpty();
    }

    public void push(int value) {
        main.add(value);
    }

    public int pop() {
        return take(false);
    }

    public int peek() {
        return take(true);
    }

    private int take(boolean keep) {
        if (main.isEmpty()) {
            throw new RuntimeException("the stack is empty");
        }
        int last = 0;
        boolean found = false;
        while (!found) {
            last = main.remove();
            if (main.isEmpty()) {
                found = true;
            } else {
                spare.add(last);
            }
        }
        while (!spare.isEmpty()) {
            main.add(spare.remove());
        }
        if (keep) {
            main.add(last);
        }
        return last;
    }
}
