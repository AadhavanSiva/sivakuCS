// Complete: you do not need to open or change this file.

/** One tool the model can use. */
public interface Tool {
    /**
     * Uses the tool.
     *
     * @return the tool's output
     * @throws RuntimeException if the tool fails; the exception's message says why
     */
    String use(String input);
}
