// Complete: you do not need to open or change this file.

/**
 * A parking meter's time left, a whole number of minutes from 0 to 120,
 * both limits included. A new meter has 0 minutes left.
 */
public interface Meter {
    /** Adds 15 minutes, but never goes above 120. */
    void addCoin();

    /** Takes 1 minute off, but never goes below 0. */
    void tick();

    /**
     * Sets the minutes left, if m is from 0 to 120 (both included). For any
     * other value, the minutes left do not change.
     *
     * @return true if the minutes were set
     */
    boolean setMinutes(int m);

    /** @return true if no minutes are left */
    boolean expired();

    /** @return the minutes left */
    int getMinutes();
}
