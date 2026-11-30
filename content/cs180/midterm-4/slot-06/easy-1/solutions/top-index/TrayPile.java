import java.util.ArrayList;

/** A Pile kept in a list: the top of the pile is the end of the list. */
public class TrayPile implements Pile {
    private final ArrayList<Integer> trays = new ArrayList<>();

    public void push(int value) {
        trays.add(value);
    }

    public int pop() {
        int top = peek();
        trays.remove(top());
        return top;
    }

    public int peek() {
        return trays.get(top());
    }

    public boolean isEmpty() {
        return size() == 0;
    }

    public int size() {
        return trays.size();
    }

    /** The index of the top number; throws if there is none. */
    private int top() {
        if (trays.size() == 0) {
            throw new RuntimeException("the pile is empty");
        }
        return trays.size() - 1;
    }
}
