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
        int at = -1;
        int i = 0;
        while (at < 0 && i < size) {
            if (numbers[i] == number) {
                at = i;
            }
            i++;
        }
        if (at < 0) {
            return false;
        }
        System.arraycopy(numbers, at + 1, numbers, at, size - at - 1);
        size--;
        if (numbers.length > 10 && size < numbers.length / 4.0) {
            int[] half = new int[numbers.length / 2];
            System.arraycopy(numbers, 0, half, 0, size);
            numbers = half;
        }
        return true;
    }
}
