import java.util.NoSuchElementException;

/** A growable list of whole numbers, kept in an array. */
public class NumberList {
    private int[] data;
    private int size;

    /** An empty list with room for 10 numbers. */
    public NumberList() {
        data = new int[10];
        size = 0;
    }

    /** @return the number at index i */
    public int get(int i) {
        if (i < 0 || i >= size) {
            throw new IndexOutOfBoundsException("index " + i + ", size " + size);
        }
        return data[i];
    }

    /** @return how many numbers the list holds */
    public int getSize() {
        return size;
    }

    /** @return the length of the array */
    public int getCapacity() {
        return data.length;
    }

    /** Adds a number at the end, doubling the array first if it is full. */
    public void add(int value) {
        if (size == data.length) {
            int[] bigger = new int[data.length * 2];
            for (int i = 0; i < size; i++) {
                bigger[i] = data[i];
            }
            data = bigger;
        }
        data[size] = value;
        size++;
    }

    /**
     * Removes the first number, as described in the question.
     *
     * @return the number removed
     * @throws NoSuchElementException if the list is empty
     */
    public int removeFirst() {
        if (size == 0) {
            throw new NoSuchElementException("the list is empty");
        }
        int first = data[0];
        for (int i = 1; i < size; i++) {
            data[i - 1] = data[i];
        }
        size--;
        if (size * 4 < data.length && data.length > 10) {
            int[] smaller = new int[Math.max(size, data.length / 4)];
            for (int i = 0; i < size; i++) {
                smaller[i] = data[i];
            }
            data = smaller;
        }
        return first;
    }
}
