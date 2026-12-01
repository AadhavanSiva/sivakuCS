// Complete: you do not need to open or change this file.

/** A stack of whole numbers: the last pushed is the first popped. */
public interface NumberStack {
    /** @return true if the stack holds no numbers */
    boolean isEmpty();

    /** Puts a number on top. */
    void push(int value);

    /**
     * Takes the top number off.
     *
     * @return that number
     * @throws RuntimeException if the stack is empty
     */
    int pop();

    /**
     * @return the top number, leaving it there
     * @throws RuntimeException if the stack is empty
     */
    int peek();
}
