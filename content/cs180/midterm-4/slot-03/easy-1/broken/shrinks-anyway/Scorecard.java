import java.util.NoSuchElementException;

/** A player's points for each round, kept in a growable array. */
public class Scorecard {
    private int[] scores;
    private int size;

    /** An empty scorecard with room for 10 rounds. */
    public Scorecard() {
        scores = new int[10];
        size = 0;
    }

    /** @return the score at index i */
    public int get(int i) {
        if (i < 0 || i >= size) {
            throw new IndexOutOfBoundsException("index " + i + ", size " + size);
        }
        return scores[i];
    }

    /** @return how many scores the scorecard holds */
    public int getSize() {
        return size;
    }

    /** @return the length of the array */
    public int getCapacity() {
        return scores.length;
    }

    /** Adds a score at the end, doubling the array first if it is full. */
    public void add(int score) {
        if (size == scores.length) {
            int[] bigger = new int[scores.length * 2];
            for (int i = 0; i < size; i++) {
                bigger[i] = scores[i];
            }
            scores = bigger;
        }
        scores[size] = score;
        size++;
    }

    /**
     * Removes the last score, as described in the question.
     *
     * @return the score removed
     * @throws NoSuchElementException if the scorecard is empty
     */
    public int removeLast() {
        if (size == 0) {
            throw new NoSuchElementException("the scorecard is empty");
        }
        int last = scores[size - 1];
        size--;
        if (size * 4 < scores.length && scores.length > 10) {
            int[] smaller = new int[scores.length / 2];
            for (int i = 0; i < size; i++) {
                smaller[i] = scores[i];
            }
            scores = smaller;
        }
        return last;
    }
}
