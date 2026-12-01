// Complete: you do not need to open or change this file.

/** A queue of whole numbers: the first added is the first removed. */
public interface NumberQueue {
    /** Adds a number at the back. */
    void add(int value);

    /**
     * Takes the number at the front out.
     *
     * @return that number
     * @throws RuntimeException if the queue is empty
     */
    int remove();

    /** @return true if the queue holds no numbers */
    boolean isEmpty();
}
