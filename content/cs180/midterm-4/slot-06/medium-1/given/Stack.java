// Complete: you do not need to open or change this file.

/** A stack of whole numbers. */
public interface Stack {
    /** Puts a number on top. */
    void push(int value);

    /**
     * Takes the top number off.
     *
     * @return the number taken off
     * @throws RuntimeException if the stack is empty
     */
    int pop();

    /** @return true if the stack holds no numbers */
    boolean isEmpty();
}
