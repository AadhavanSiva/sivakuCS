// Hidden: lets your tests compile. Test runs them against other SmartSpeaker classes.
/** A speaker. */
public class SmartSpeaker implements Speaker {
    private int volume = 20;

    public boolean setVolume(int v) {
        if (v < 0 || v > 40) {
            return false;
        }
        volume = v;
        return true;
    }

    public void louder() {
        if (volume < 40) {
            volume++;
        }
    }

    public void quieter() {
        if (volume > 0) {
            volume--;
        }
    }

    public boolean audibleOver(int noise) {
        return volume > noise;
    }

    public int getVolume() {
        return volume;
    }
}
