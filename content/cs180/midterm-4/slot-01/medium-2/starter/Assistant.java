import java.util.ArrayList;
import java.util.List;

/** Runs a model step by step, using the tools it asks for. */
public class Assistant {
    private final Model model;
    private final Toolbox toolbox;
    private final int maxSteps;
    private List<String> transcript = new ArrayList<>();

    public Assistant(Model model, Toolbox toolbox, int maxSteps) {
        this.model = model;
        this.toolbox = toolbox;
        this.maxSteps = maxSteps;
    }

    /** @return the transcript of the latest run */
    public List<String> getTranscript() {
        return transcript;
    }

    /**
     * Runs the model on a goal, as described in the question.
     *
     * @return the model's answer, or "OUT OF STEPS"
     */
    public String run(String goal) {
        return "";
    }
}
