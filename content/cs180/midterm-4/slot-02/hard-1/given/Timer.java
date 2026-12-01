// Complete: you do not need to open or change this file.

/**
 * A kitchen timer's time left, a whole number of seconds from 0 to 3600,
 * both limits included. A new timer has 0 seconds left.
 */
public interface Timer {
    /**
     * Sets the seconds left to s.
     *
     * @throws IllegalArgumentException if s is not from 0 to 3600 (both
     *     included); the seconds left then do not change
     */
    void set(int s);

    /** Takes 1 second off, but never goes below 0. */
    void tick();

    /** @return true if more than s seconds are left (equal is not enough) */
    boolean longerThan(int s);

    /** @return the seconds left */
    int getSeconds();
}
