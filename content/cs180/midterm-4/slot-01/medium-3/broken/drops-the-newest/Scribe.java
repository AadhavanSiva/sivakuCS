import java.util.ArrayList;
import java.util.List;

/** Runs a model step by step, keeping the transcript short enough for it to read. */
public class Scribe {
    private final Model model;
    private final Tools tools;
    private final int maxSteps;
    private final int maxLines;
    private List<String> transcript = new ArrayList<>();
    private int dropped = 0;

    public Scribe(Model model, Tools tools, int maxSteps, int maxLines) {
        this.model = model;
        this.tools = tools;
        this.maxSteps = maxSteps;
        this.maxLines = maxLines;
    }

    /** @return the transcript of the latest run */
    public List<String> getTranscript() {
        return transcript;
    }

    /** @return how many lines the latest run removed */
    public int getDropped() {
        return dropped;
    }

    /**
     * Runs the model on a task, as described in the question.
     *
     * @return the model's conclusion, or "UNFINISHED"
     */
    public String run(String task) {
        transcript = new ArrayList<>();
        transcript.add("BRIEF " + task);
        dropped = 0;
        for (int step = 0; step < maxSteps; step++) {
            while (transcript.size() > maxLines) {
                transcript.remove(transcript.size() - 1);
                dropped++;
            }
            String reply = model.reply(transcript);
            transcript.add(reply);
            if (reply.startsWith("CONCLUDE ")) {
                return reply.substring("CONCLUDE ".length());
            }
            if (reply.startsWith("LOOKUP ")) {
                String request = reply.substring("LOOKUP ".length());
                transcript.add("NOTE " + tools.run(request));
            }
        }
        return "UNFINISHED";
    }
}
