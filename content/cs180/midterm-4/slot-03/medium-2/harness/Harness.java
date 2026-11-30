import java.util.ArrayList;
import java.util.List;
import sivaku.harness.Check;

/**
 * Hidden tests for StepLog.remove. Each public static method is one case.
 * A plain list (`model`) mirrors every call, so each removal checks the count
 * returned, then the log's contents, size and capacity.
 */
public class Harness {

    /** A log holding 1, 2, ..., n, added in order, and its model. */
    static StepLog upTo(int n, List<Integer> model) {
        StepLog log = new StepLog();
        for (int i = 1; i <= n; i++) {
            log.add(i);
            model.add(i);
        }
        return log;
    }

    static int[] contents(StepLog log) {
        int[] values = new int[log.getSize()];
        for (int i = 0; i < values.length; i++) {
            values[i] = log.get(i);
        }
        return values;
    }

    static int[] ints(List<Integer> model) {
        return model.stream().mapToInt(Integer::intValue).toArray();
    }

    /** remove(index), checked against the model, then the capacity it should have. */
    static void removeAt(StepLog log, List<Integer> model, int index, int capacity) {
        int before = log.getSize();
        String call = "remove(" + index + ") with " + before + " counts";
        Check.equal(call, (int) model.remove(index), log.remove(index));
        Check.equal(call + ": getSize() after", before - 1, log.getSize());
        Check.ints(call + ": the counts after, by get(i)", ints(model), contents(log));
        Check.equal(call + ": getCapacity() after", capacity, log.getCapacity());
    }

    /** Removes at `where(size)` until the log holds `size`, with the capacity expected after each call. */
    static void removeDownTo(StepLog log, List<Integer> model, int size, java.util.function.IntUnaryOperator where, int[] capacityAfter) {
        int call = 0;
        while (log.getSize() > size) {
            removeAt(log, model, where.applyAsInt(log.getSize()), capacityAfter[call]);
            call++;
        }
    }

    static void unchanged(String what, StepLog log, int[] counts, int capacity) {
        Check.ints(what + ": the counts, by get(i)", counts, contents(log));
        Check.equal(what + ": getSize()", counts.length, log.getSize());
        Check.equal(what + ": getCapacity()", capacity, log.getCapacity());
    }

    public static void sampleFromTheHandout() {
        StepLog log = new StepLog();
        log.add(4200);
        log.add(9100);
        log.add(2600);
        log.add(7300);
        Check.equal("remove(1)", 9100, log.remove(1));
        Check.ints("the counts left", new int[] {4200, 2600, 7300}, contents(log));
        Check.equal("getCapacity()", 10, log.getCapacity());
    }

    public static void middleKeepsOrder() {
        List<Integer> model = new ArrayList<>(List.of(5, 8, 5, 3, 9));
        StepLog log = new StepLog();
        for (int v : model) {
            log.add(v);
        }
        removeAt(log, model, 2, 10);
        removeAt(log, model, 1, 10);
        removeAt(log, model, 1, 10);
    }

    public static void firstLastAndFull() {
        List<Integer> model = new ArrayList<>();
        // Every slot in use: the counts after the index fill the array to its end.
        StepLog log = upTo(10, model);
        Check.equal("getCapacity() with 10 counts", 10, log.getCapacity());
        removeAt(log, model, 3, 10);
        removeAt(log, model, 0, 10);
        removeAt(log, model, log.getSize() - 1, 10);
        removeAt(log, model, log.getSize() - 1, 10);
        removeAt(log, model, 0, 10);
    }

    public static void badIndexChangesNothing() {
        List<Integer> model = new ArrayList<>();
        StepLog log = upTo(5, model);
        int[] counts = {1, 2, 3, 4, 5};
        for (int index : new int[] {5, -1, 6, 40, Integer.MIN_VALUE}) {
            Check.throwsException("remove(" + index + ") with 5 counts", IndexOutOfBoundsException.class, () -> log.remove(index));
            unchanged("after remove(" + index + ")", log, counts, 10);
        }
        // A big log with few counts in use: a bad index must not shrink it either.
        List<Integer> bigModel = new ArrayList<>();
        StepLog big = upTo(21, bigModel);
        removeDownTo(big, bigModel, 10, size -> size - 1, new int[] {40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40});
        Check.throwsException("remove(10) with 10 counts", IndexOutOfBoundsException.class, () -> big.remove(10));
        unchanged("after remove(10)", big, ints(bigModel), 40);
        StepLog empty = new StepLog();
        Check.throwsException("remove(0) on an empty log", IndexOutOfBoundsException.class, () -> empty.remove(0));
        unchanged("the empty log after remove(0)", empty, new int[0], 10);
    }

    public static void shrinksBelowAQuarter() {
        List<Integer> model = new ArrayList<>();
        StepLog log = upTo(21, model);
        Check.equal("getCapacity() with 21 counts", 40, log.getCapacity());
        // 20 counts down to 10 keep 40 slots (10 is a quarter of 40); 9 is fewer: 20 slots.
        removeDownTo(log, model, 9, size -> 3, new int[] {40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 20});
    }

    public static void aQuarterExactlyStays() {
        List<Integer> model = new ArrayList<>();
        StepLog log = upTo(20, model);
        Check.equal("getCapacity() with 20 counts", 20, log.getCapacity());
        removeDownTo(log, model, 4, size -> size / 2, new int[] {20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 10});
    }

    public static void neverBelowTen() {
        List<Integer> model = new ArrayList<>();
        StepLog log = upTo(11, model);
        removeDownTo(log, model, 0, size -> size - 1, new int[] {20, 20, 20, 20, 20, 20, 10, 10, 10, 10, 10});
        log.add(6);
        Check.equal("getCapacity() after adding again", 10, log.getCapacity());
    }

    public static void contentsAfterShrink() {
        List<Integer> model = new ArrayList<>();
        StepLog log = upTo(30, model);
        // From all over the log: 29 down to 10 counts keep 40 slots; 9 to 5: 20; 4 to 1: 10.
        removeDownTo(log, model, 1, size -> size * 13 / 17, new int[] {40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40,
            40, 40, 40, 40, 40, 40, 40, 40, 20, 20, 20, 20, 20, 10, 10, 10, 10});
    }

    public static void addAfterShrink() {
        List<Integer> model = new ArrayList<>();
        StepLog log = upTo(21, model);
        removeDownTo(log, model, 9, size -> size / 3, new int[] {40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 20});
        for (int v = 22; v <= 32; v++) {
            log.add(v);
            model.add(v);
        }
        Check.equal("getCapacity() after adding 11 more", 20, log.getCapacity());
        log.add(33);
        model.add(33);
        Check.equal("getCapacity() after the 21st", 40, log.getCapacity());
        Check.ints("the counts, by get(i)", ints(model), contents(log));
    }
}
