// Complete: you do not need to open or change this file.

/** Carries out requests. A request can fail. */
public interface Tools {
    /**
     * Carries out the request.
     *
     * @return what happened, as text
     * @throws RuntimeException if the request failed this time; the same request may work if tried again
     */
    String run(String request);
}
