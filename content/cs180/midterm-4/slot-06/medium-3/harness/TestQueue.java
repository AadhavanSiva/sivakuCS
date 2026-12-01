import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** The question's NumberQueue, instrumented: it behaves as LinkedNumberQueue does and logs every add and remove. */
public class TestQueue implements NumberQueue {
    private final String name;
    private final List<String> log;
    private final List<Integer> items = new ArrayList<>();

    TestQueue(String name, List<String> log) {
        this.name = name;
        this.log = log;
    }

    public void add(int value) {
        log.add(name + ".add(" + value + ")");
        items.add(value);
    }

    public int remove() {
        if (items.isEmpty()) {
            log.add(name + ".remove() on empty");
            throw new RuntimeException("the queue is empty");
        }
        int value = items.remove(0);
        log.add(name + ".remove() " + value);
        return value;
    }

    public boolean isEmpty() {
        return items.isEmpty();
    }

    /** Checks what the queue holds, front first. */
    void checkHolds(String what, int... expected) {
        int[] actual = items.stream().mapToInt(Integer::intValue).toArray();
        if (!Arrays.equals(expected, actual)) {
            throw new AssertionError(what + ": " + name + ", front first ==> expected: <" + Arrays.toString(expected)
                    + "> but was: <" + Arrays.toString(actual) + ">");
        }
    }
}
