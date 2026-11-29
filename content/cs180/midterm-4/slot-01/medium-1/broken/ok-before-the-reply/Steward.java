import java.util.ArrayList;
import java.util.List;

/** Runs a model step by step, carrying out the requests the approver allows. */
public class Steward {
    private final Model model;
    private final Tools tools;
    private final Approver approver;
    private final int maxSteps;
    private List<String> transcript = new ArrayList<>();

    public Steward(Model model, Tools tools, Approver approver, int maxSteps) {
        this.model = model;
        this.tools = tools;
        this.approver = approver;
        this.maxSteps = maxSteps;
    }

    /** @return the transcript of the latest run */
    public List<String> getTranscript() {
        return transcript;
    }

    /**
     * Runs the model on a job, as described in the question.
     *
     * @return the model's answer, or "TIMED OUT"
     */
    public String run(String job) {
        transcript = new ArrayList<>();
        transcript.add("JOB " + job);
        for (int step = 0; step < maxSteps; step++) {
            String reply = model.reply(transcript);
            if (!reply.startsWith("DO ")) {
                transcript.add(reply);
            }
            if (reply.startsWith("DONE ")) {
                return reply.substring("DONE ".length());
            }
            if (reply.startsWith("DO ")) {
                String request = reply.substring("DO ".length());
                if (approver.approves(request)) {
                    transcript.add("OK " + tools.run(request));
                } else {
                    transcript.add("REFUSED " + request);
                }
                transcript.add(reply);
            }
        }
        return "TIMED OUT";
    }
}
