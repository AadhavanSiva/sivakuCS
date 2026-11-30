// Complete: you do not need to open or change this file.

/** A pile of numbers: the last number put on is the first taken off. */
public interface Pile {
    /** Puts a number on top. */
    void push(int value);

    /**
     * Takes the top number off.
     *
     * @return that number
     * @throws RuntimeException if the pile is empty
     */
    int pop();

    /**
     * @return the top number, leaving it on the pile
     * @throws RuntimeException if the pile is empty
     */
    int peek();

    /** @return true if the pile holds no numbers */
    boolean isEmpty();

    /** @return how many numbers the pile holds */
    int size();
}
