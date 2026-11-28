import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

public class BarrelTest {
    @Test
    public void startsEmpty() {
        RainBarrel barrel = new AgentBarrel();
        assertEquals(0, barrel.getLitres());
    }
}
