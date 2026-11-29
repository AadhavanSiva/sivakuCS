// Written by an AI agent from the comments in RainBarrel.java. Read-only.

/** A rain barrel. */
public class AgentBarrel implements RainBarrel {
    private int litres;

    public boolean collect(int amount) {
        if (amount < 1 || amount >= 30) {
            return false;
        }
        litres = litres + amount;
        return true;
    }

    public int draw(int amount) {
        int taken = Math.min(amount, litres);
        litres -= taken;
        return taken;
    }

    public boolean isLow() {
        return litres <= 15;
    }

    public int getLitres() {
        return litres;
    }
}
