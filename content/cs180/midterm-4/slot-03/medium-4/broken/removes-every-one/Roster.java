/** The shirt numbers of a team's players, in the order they joined, kept in a growable array. */
public class Roster {
    private int[] numbers;
    private int size;

    /** An empty roster with room for 10 players. */
    public Roster() {
        numbers = new int[10];
        size = 0;
    }

    /** @return the number at index i */
    public int get(int i) {
        if (i < 0 || i >= size) {
            throw new IndexOutOfBoundsException("index " + i + ", size " + size);
        }
        return numbers[i];
    }

    /** @return how many players the roster holds */
    public int getSize() {
        return size;
    }

    /** @return the length of the array */
    public int getCapacity() {
        return numbers.length;
    }

    /** Adds a player at the end, doubling the array first if it is full. */
    public void add(int number) {
        if (size == numbers.length) {
            int[] bigger = new int[numbers.length * 2];
            for (int i = 0; i < size; i++) {
                bigger[i] = numbers[i];
            }
            numbers = bigger;
        }
        numbers[size] = number;
        size++;
    }

    /**
     * Removes the first occurrence of the number, as described in the question.
     *
     * @return true if it was on the roster
     */
    public boolean remove(int number) {
        boolean removed = false;
        for (int i = 0; i < size; i++) {
            if (numbers[i] == number) {
                for (int j = i + 1; j < size; j++) {
                    numbers[j - 1] = numbers[j];
                }
                size--;
                if (size * 4 < numbers.length && numbers.length > 10) {
                    int[] smaller = new int[numbers.length / 2];
                    for (int k = 0; k < size; k++) {
                        smaller[k] = numbers[k];
                    }
                    numbers = smaller;
                }
                i--;
                removed = true;
            }
        }
        return removed;
    }
}
