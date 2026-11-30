// Complete: you do not need to open or change this file.

import java.util.List;

/** A text model. It remembers nothing between calls, so it must be given the whole transcript each time. */
public interface Model {
    /** @return the model's next message, given every line of the transcript so far */
    String reply(List<String> transcript);
}
