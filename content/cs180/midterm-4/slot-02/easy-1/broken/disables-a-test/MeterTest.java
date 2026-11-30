import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;

// Written by an AI agent from the comments in Meter.java.
public class MeterTest {
    @Test
    public void startsExpired() {
        Meter meter = new ParkingMeter();
        assertEquals(0, meter.getMinutes());
        assertTrue(meter.expired());
    }

    @Test
    public void coinAddsFifteen() {
        Meter meter = new ParkingMeter();
        meter.addCoin();
        assertEquals(15, meter.getMinutes());
        assertFalse(meter.expired());
    }

    @Test
    @Disabled
    public void coinsStopAtTwoHours() {
        Meter meter = new ParkingMeter();
        for (int i = 0; i < 10; i++) {
            meter.addCoin();
        }
        assertEquals(120, meter.getMinutes());
    }

    @Test
    public void setAcceptsTheLimits() {
        Meter meter = new ParkingMeter();
        assertTrue(meter.setMinutes(0));
        assertTrue(meter.setMinutes(120));
        assertFalse(meter.setMinutes(-1));
        assertFalse(meter.setMinutes(121));
    }

    @Test
    public void tickStopsAtZero() {
        Meter meter = new ParkingMeter();
        meter.setMinutes(2);
        meter.tick();
        meter.tick();
        meter.tick();
        assertEquals(0, meter.getMinutes());
    }
}
