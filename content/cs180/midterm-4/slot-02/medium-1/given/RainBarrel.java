// Complete: you do not need to open or change this file.

/**
 * A rain barrel that holds whole litres of water. Its capacity is 120 litres.
 * A new barrel holds 0 litres.
 */
public interface RainBarrel {
    /**
     * Adds the water from one shower. A shower brings 1 to 30 litres, both
     * limits included; for any other amount, nothing changes and the method
     * returns false. Water beyond the capacity spills away: the barrel never
     * holds more than 120 litres.
     *
     * @return true if the amount was from 1 to 30
     */
    boolean collect(int litres);

    /**
     * Takes up to the given number of litres out of the barrel; it never
     * holds less than 0.
     *
     * @return the number of litres actually taken
     */
    int draw(int litres);

    /** @return true if the barrel holds fewer than 15 litres */
    boolean isLow();

    /** @return the litres held */
    int getLitres();
}
