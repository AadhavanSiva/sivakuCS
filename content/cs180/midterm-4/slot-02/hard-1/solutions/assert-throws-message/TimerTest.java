import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

// Written by an AI agent from the comments in Timer.java.
public class TimerTest {
    @Test
    public void startsAtZero() {
        Timer timer = new KitchenTimer();
        assertEquals(0, timer.getSeconds());
    }

    @Test
    public void rejectsOverAnHour() {
        Timer timer = new KitchenTimer();
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class, () -> timer.set(3601));
        assertNotNull(e);
        assertEquals(0, timer.getSeconds());
    }

    @Test
    public void tickStopsAtZero() {
        Timer timer = new KitchenTimer();
        timer.set(2);
        timer.tick();
        timer.tick();
        timer.tick();
        assertEquals(0, timer.getSeconds());
    }

    @Test
    public void notLongerAtTheSameTime() {
        Timer timer = new KitchenTimer();
        timer.set(30);
        assertFalse(timer.longerThan(30));
        assertTrue(timer.longerThan(29));
    }

    @Test
    public void acceptsExactlyAnHour() {
        Timer timer = new KitchenTimer();
        timer.set(3600);
        assertEquals(3600, timer.getSeconds());
        assertTrue(timer.longerThan(3599));
    }
}
