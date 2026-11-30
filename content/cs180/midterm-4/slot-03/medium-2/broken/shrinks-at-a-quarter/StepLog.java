/** A walker's daily step counts, kept in a growable array. */
public class StepLog {
    private int[] counts;
    private int size;

    /** An empty log with room for 10 counts. */
    public StepLog() {
        counts = new int[10];
        size = 0;
    }

    /** @return the count at index i */
    public int get(int i) {
        if (i < 0 || i >= size) {
            throw new IndexOutOfBoundsException("index " + i + ", size " + size);
        }
        return counts[i];
    }

    /** @return how many counts the log holds */
    public int getSize() {
        return size;
    }

    /** @return the length of the array */
    public int getCapacity() {
        return counts.length;
    }

    /** Adds a count at the end, doubling the array first if it is full. */
    public void add(int count) {
        if (size == counts.length) {
            int[] bigger = new int[counts.length * 2];
            for (int i = 0; i < size; i++) {
                bigger[i] = counts[i];
            }
            counts = bigger;
        }
        counts[size] = count;
        size++;
    }

    /**
     * Removes the count at the index, as described in the question.
     *
     * @return the count removed
     * @throws IndexOutOfBoundsException if the index is not from 0 to size - 1
     */
    public int remove(int index) {
        if (index < 0 || index >= size) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
        int removed = counts[index];
        for (int i = index + 1; i < size; i++) {
            counts[i - 1] = counts[i];
        }
        size--;
        if (size * 4 <= counts.length && counts.length > 10) {
            int[] smaller = new int[counts.length / 2];
            for (int i = 0; i < size; i++) {
                smaller[i] = counts[i];
            }
            counts = smaller;
        }
        return removed;
    }
}
