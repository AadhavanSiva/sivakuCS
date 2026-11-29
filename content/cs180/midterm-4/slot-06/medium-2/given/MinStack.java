// Complete: you do not need to open or change this file.

/** A stack of whole numbers that can also say which number it holds is the smallest. */
public interface MinStack {
    /** Puts a number on top. */
    void push(int value);

    /**
     * Takes the top number off.
     *
     * @return the number taken off
     * @throws RuntimeException if the stack is empty
     */
    int pop();

    /**
     * @return the smallest number held
     * @throws RuntimeException if the stack is empty
     */
    int min();

    /** @return true if the stack holds no numbers */
    boolean isEmpty();
}
