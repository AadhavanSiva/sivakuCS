// Hidden: lets your tests compile. Test runs them against other ParkingMeter classes.
/** A parking meter. */
public class ParkingMeter implements Meter {
    private int minutes = 0;

    public void addCoin() {
        minutes = Math.min(120, minutes + 15);
    }

    public void tick() {
        if (minutes > 0) {
            minutes--;
        }
    }

    public boolean setMinutes(int m) {
        if (m < 0 || m > 120) {
            return false;
        }
        minutes = m;
        return true;
    }

    public boolean expired() {
        return minutes == 0;
    }

    public int getMinutes() {
        return minutes;
    }
}
