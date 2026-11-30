import java.util.ArrayList;

/** A Pile kept in a list: the top of the pile is the end of the list. */
public class TrayPile implements Pile {
    private final ArrayList<Integer> trays = new ArrayList<>();

    public void push(int value) {
    }

    public int pop() {
        return 0;
    }

    public int peek() {
        return 0;
    }

    public boolean isEmpty() {
        return false;
    }

    public int size() {
        return 0;
    }
}
