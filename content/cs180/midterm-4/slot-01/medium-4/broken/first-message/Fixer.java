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
        int steps = 0;
        while (steps < maxSteps) {
            String reply = model.reply(transcript);
            steps++;
            transcript.add(reply);
            if (reply.startsWith("SOLVED ")) {
                return reply.substring("SOLVED ".length());
            }
            if (reply.startsWith("TRY ")) {
                String request = reply.substring("TRY ".length());
                int retries = 0;
                String first = null;
                boolean done = false;
                while (!done) {
                    try {
                        String output = tools.run(request);
                        transcript.add("GOT " + output);
                        done = true;
                    } catch (RuntimeException e) {
                        if (first == null) {
                            first = e.getMessage();
                        }
                        if (retries < maxRetries && steps < maxSteps) {
                            retries++;
                            steps++;
                        } else {
                            transcript.add("FAILED " + (first == null ? e.getMessage() : first));
                            done = true;
                        }
                    }
                }
            }
        }
        return "STUCK";
    }
}
