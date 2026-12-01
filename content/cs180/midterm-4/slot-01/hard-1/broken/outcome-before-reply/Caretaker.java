import java.util.ArrayList;
import java.util.List;

/** Runs a model step by step, carrying out the requests the approver allows, within a budget of actions. */
public class Caretaker {
    private final Model model;
    private final Tools tools;
    private final Approver approver;
    private final int maxSteps;
    private final int maxActions;
    private List<String> transcript = new ArrayList<>();

    public Caretaker(Model model, Tools tools, Approver approver, int maxSteps, int maxActions) {
        this.model = model;
        this.tools = tools;
        this.approver = approver;
        this.maxSteps = maxSteps;
        this.maxActions = maxActions;
    }

    /** @return the transcript of the latest run */
    public List<String> getTranscript() {
        return transcript;
    }

    /**
     * Runs the model on an errand, as described in the question.
     *
     * @return the model's report, "OVER BUDGET" or "NO REPORT"
     */
    public String run(String errand) {
        transcript = new ArrayList<>();
        transcript.add("ERRAND " + errand);
        int actions = 0;
        for (int step = 0; step < maxSteps; step++) {
            String reply = model.reply(transcript);
            if (reply.startsWith("REPORT ")) {
                transcript.add(reply);
                return reply.substring("REPORT ".length());
            }
            if (!reply.startsWith("ACTION ")) {
                transcript.add(reply);
            }
            if (reply.startsWith("ACTION ")) {
                String request = reply.substring("ACTION ".length());
                if (!approver.approves(request)) {
                    transcript.add(reply);
                    transcript.add("VETOED " + request);
                } else if (actions == maxActions) {
                    return "OVER BUDGET";
                } else {
                    transcript.add("OUTCOME " + tools.run(request));
                    transcript.add(reply);
                    actions++;
                }
            }
        }
        return "NO REPORT";
    }
}
