import java.util.ArrayList;
import java.util.List;

/** Runs a model step by step, retrying requests that fail. */
public class Fixer {
    private final Model model;
    private final Tools tools;
    private final int maxSteps;
    private final int maxRetries;
    private List<String> transcript = new ArrayList<>();

    public Fixer(Model model, Tools tools, int maxSteps, int maxRetries) {
        this.model = model;
        this.tools = tools;
        this.maxSteps = maxSteps;
        this.maxRetries = maxRetries;
    }

    /** @return the transcript of the latest run */
    public List<String> getTranscript() {
        return transcript;
    }

    /**
     * Runs the model on a problem, as described in the question.
     *
     * @return the model's solution, or "STUCK"
     */
    public String run(String problem) {
        transcript = new ArrayList<>();
        transcript.add("PROBLEM " + problem);
        stepsLeft = maxSteps;
        while (stepsLeft > 0) {
            stepsLeft--;
            String reply = model.reply(transcript);
            transcript.add(reply);
            if (reply.startsWith("SOLVED ")) {
                return reply.substring(7);
            } else if (reply.startsWith("TRY ")) {
                transcript.add(attempt(reply.substring(4)));
            }
        }
        return "STUCK";
    }

    private int stepsLeft;

    /** Tries the request, retrying within the limits; returns the line to add. */
    private String attempt(String request) {
        String message = null;
        for (int retries = 0; ; retries++) {
            try {
                return "GOT " + tools.run(request);
            } catch (RuntimeException e) {
                message = e.getMessage();
            }
            if (retries == maxRetries || stepsLeft == 0) {
                return "FAILED " + message;
            }
            stepsLeft--;
        }
    }
}
