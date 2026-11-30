import java.util.ArrayList;

/** A Pile kept in a list: the top of the pile is the end of the list. */
public class TrayPile implements Pile {
    private final ArrayList<Integer> trays = new ArrayList<>();
    private int count = 0;

    public void push(int value) {
        trays.add(value);
        count++;
    }

    public int pop() {
        if (trays.isEmpty()) {
            throw new RuntimeException("the pile is empty");
        }
        count--;
        return trays.remove(trays.size() - 1);
    }

    public int peek() {
        if (trays.isEmpty()) {
            throw new RuntimeException("the pile is empty");
        }
        return trays.get(trays.size() - 1);
    }

    public boolean isEmpty() {
        return trays.isEmpty();
    }

    public int size() {
        return count;
    }
}
