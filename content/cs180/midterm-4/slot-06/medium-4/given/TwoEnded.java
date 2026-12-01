// Complete: you do not need to open or change this file.

/** Numbers in a line that can be added and removed at both ends. */
public interface TwoEnded {
    /** @return true if the line holds no numbers */
    boolean isEmpty();

    /** @return how many numbers the line holds */
    int size();

    /** Adds a number at the front. */
    void addFirst(int value);

    /** Adds a number at the back. */
    void addLast(int value);

    /**
     * Takes the number at the front out.
     *
     * @return that number
     * @throws RuntimeException if the line is empty
     */
    int removeFirst();

    /**
     * Takes the number at the back out.
     *
     * @return that number
     * @throws RuntimeException if the line is empty
     */
    int removeLast();
}
