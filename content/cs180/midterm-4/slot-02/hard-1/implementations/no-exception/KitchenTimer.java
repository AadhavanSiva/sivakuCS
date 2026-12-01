/** A kitchen timer. */
public class KitchenTimer implements Timer {
    private int seconds = 0;

    public void set(int s) {
        if (s < 0 || s > 3600) {
            return;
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
