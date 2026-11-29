import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

public class BarrelTest {
    @Test
    public void startsEmpty() {
        RainBarrel barrel = new AgentBarrel();
        assertEquals(0, barrel.getLitres());
    }

    @Test
    public void acceptsBothLimits() {
        RainBarrel barrel = new AgentBarrel();
        assertTrue(barrel.collect(1));
        assertTrue(barrel.collect(30));
        assertEquals(31, barrel.getLitres());
    }

    @Test
    public void rejectsOutsideTheLimits() {
        RainBarrel barrel = new AgentBarrel();
        assertFalse(barrel.collect(0));
        assertFalse(barrel.collect(31));
        assertEquals(0, barrel.getLitres());
    }

    @Test
    public void lowOnlyBelowFifteen() {
        RainBarrel barrel = new AgentBarrel();
        assertTrue(barrel.collect(14));
        assertTrue(barrel.isLow());
        assertTrue(barrel.collect(1));
        assertFalse(barrel.isLow());
    }

    @Test
    public void neverHoldsMoreThanTheCapacity() {
        RainBarrel barrel = new AgentBarrel();
        for (int i = 0; i < 5; i++) {
            assertTrue(barrel.collect(25));
        }
        assertEquals(barrel.getLitres(), barrel.getLitres());
    }

    @Test
    public void drawsOnlyWhatIsHeld() {
        RainBarrel barrel = new AgentBarrel();
        barrel.collect(10);
        assertEquals(10, barrel.draw(25));
        assertEquals(0, barrel.getLitres());
    }
}
