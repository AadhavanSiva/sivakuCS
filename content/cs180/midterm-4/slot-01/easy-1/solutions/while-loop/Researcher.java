import java.util.ArrayList;
import java.util.List;

/** Runs a model step by step, carrying out every request it makes. */
public class Researcher {
    private final Model model;
    private final Tools tools;
    private final int maxSteps;
    private List<String> transcript = new ArrayList<>();

    public Researcher(Model model, Tools tools, int maxSteps) {
        this.model = model;
        this.tools = tools;
        this.maxSteps = maxSteps;
    }

    /** @return the transcript of the latest run */
    public List<String> getTranscript() {
        return transcript;
    }

    /**
     * Runs the model on a topic, as described in the question.
     *
     * @return the model's answer, or "GAVE UP"
     */
    public String run(String topic) {
        transcript = new ArrayList<>();
        transcript.add("TOPIC " + topic);
        int steps = 0;
        while (steps < maxSteps) {
            steps++;
            String reply = model.reply(transcript);
            transcript.add(reply);
            if (reply.startsWith("FINISH ")) {
                return reply.substring(7);
            } else if (reply.startsWith("FETCH ")) {
                String found = tools.run(reply.substring(6));
                transcript.add("FOUND " + found);
            }
        }
        return "GAVE UP";
    }
}
