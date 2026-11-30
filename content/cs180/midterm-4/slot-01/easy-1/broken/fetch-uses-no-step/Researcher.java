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
        for (int step = 0; step < maxSteps; step++) {
            String reply = model.reply(transcript);
            while (reply.startsWith("FETCH ")) {
                transcript.add(reply);
                transcript.add("FOUND " + tools.run(reply.substring("FETCH ".length())));
                reply = model.reply(transcript);
            }
            transcript.add(reply);
            if (reply.startsWith("FINISH ")) {
                return reply.substring("FINISH ".length());
            }
            if (reply.startsWith("FETCH ")) {
                String request = reply.substring("FETCH ".length());
                transcript.add("FOUND " + tools.run(request));
            }
        }
        return "GAVE UP";
    }
}
