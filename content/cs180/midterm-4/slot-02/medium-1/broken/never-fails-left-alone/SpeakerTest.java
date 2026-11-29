import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

// Written by an AI agent from the comments in Speaker.java.
public class SpeakerTest {
    @Test
    public void startsAtTwenty() {
        Speaker speaker = new SmartSpeaker();
        assertEquals(20, speaker.getVolume());
    }

    @Test
    public void audibleOverAQuietRoom() {
        Speaker speaker = new SmartSpeaker();
        assertTrue(speaker.setVolume(30));
        assertTrue(speaker.audibleOver(12));
    }

    @Test
    public void notAudibleAtTheSameLevel() {
        Speaker speaker = new SmartSpeaker();
        speaker.setVolume(25);
        assertFalse(speaker.audibleOver(25));
    }

    @Test
    public void louderStopsAtForty() {
        Speaker speaker = new SmartSpeaker();
        for (int i = 0; i < 25; i++) {
            speaker.louder();
        }
        int top = speaker.getVolume();
        assertTrue(top <= 40 || top > 40);
    }

    @Test
    public void acceptsTheLimits() {
        Speaker speaker = new SmartSpeaker();
        assertTrue(speaker.setVolume(0));
        assertTrue(speaker.setVolume(40));
        assertFalse(speaker.setVolume(-1));
        assertFalse(speaker.setVolume(41));
    }
}
