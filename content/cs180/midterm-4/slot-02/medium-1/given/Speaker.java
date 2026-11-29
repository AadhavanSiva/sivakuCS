// Complete: you do not need to open or change this file.

/**
 * A speaker's volume, a whole number from 0 to 40, both limits included.
 * A new speaker's volume is 20.
 */
public interface Speaker {
    /**
     * Sets the volume, if v is from 0 to 40 (both included). For any other
     * value, the volume does not change.
     *
     * @return true if the volume was set
     */
    boolean setVolume(int v);

    /** Raises the volume by 1, but never above 40. */
    void louder();

    /** Lowers the volume by 1, but never below 0. */
    void quieter();

    /** @return true if the volume is greater than the noise level (equal is not enough) */
    boolean audibleOver(int noise);

    /** @return the volume */
    int getVolume();
}
