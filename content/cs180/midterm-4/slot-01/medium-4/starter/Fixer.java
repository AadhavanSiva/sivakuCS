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
        return "";
    }
}
