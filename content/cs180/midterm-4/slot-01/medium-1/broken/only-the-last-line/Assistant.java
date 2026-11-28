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
        transcript = new ArrayList<>();
        transcript.add("GOAL " + goal);
        for (int step = 0; step < maxSteps; step++) {
            String reply = model.reply(new ArrayList<>(transcript.subList(transcript.size() - 1, transcript.size())));
            transcript.add(reply);
            if (reply.startsWith("ANSWER ")) {
                return reply.substring("ANSWER ".length());
            }
            if (reply.startsWith("USE ")) {
                String rest = reply.substring("USE ".length());
                int space = rest.indexOf(" ");
                String name = space == -1 ? rest : rest.substring(0, space);
                String input = space == -1 ? "" : rest.substring(space + 1);
                Tool tool = toolbox.find(name);
                if (tool == null) {
                    transcript.add("ERROR no tool named " + name);
                } else {
                    try {
                        transcript.add("OUTPUT " + tool.use(input));
                    } catch (RuntimeException e) {
                        transcript.add("ERROR " + e.getMessage());
                    }
                }
            }
        }
        return "OUT OF STEPS";
    }
}
