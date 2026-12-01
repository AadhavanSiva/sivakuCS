// Complete: you do not need to open or change this file.

/** Decides whether a request may be carried out. */
public interface Approver {
    /** @return true if the request may be carried out */
    boolean approves(String request);
}
