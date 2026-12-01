// Hidden: lets your tests compile. Test runs them against other KitchenTimer classes.
/** A kitchen timer. */
public class KitchenTimer implements Timer {
    private int seconds = 0;

    public void set(int s) {
        if (s < 0 || s > 3600) {
            throw new IllegalArgumentException("seconds must be from 0 to 3600: " + s);
        }
        seconds = s;
    }

    public void tick() {
        if (seconds > 0) {
            seconds--;
        }
    }

    public boolean longerThan(int s) {
        return seconds > s;
    }

    public int getSeconds() {
        return seconds;
    }
}
