// Complete: you do not need to open or change this file.

/** Ticket numbers waiting their turn: the first added is the first out. */
public interface TicketLine {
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

    /** @return how many numbers are waiting */
    int size();

    /** Takes every waiting number out, so none are left. */
    void clear();
}
