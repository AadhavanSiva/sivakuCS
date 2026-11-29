// Complete: you do not need to open or change this file.

/** Numbers waiting their turn: the first added is the first out. */
public interface WaitingLine {
    /** @return true if no numbers are waiting */
    boolean isEmpty();

    /** Adds a number at the back. */
    void add(int value);

    /**
     * Takes the number at the front out.
     *
     * @return that number
     * @throws RuntimeException if no numbers are waiting
     */
    int remove();

    /**
     * @return the number at the front, leaving it there
     * @throws RuntimeException if no numbers are waiting
     */
    int peek();
}
