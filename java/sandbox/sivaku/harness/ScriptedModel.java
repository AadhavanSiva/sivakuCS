package sivaku.harness;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.function.Function;

/**
 * A fake text model for agent-harness questions (Midterm 4, slot 1). It
 * replies from a script and records every transcript it is shown, as a
 * copy taken at the moment of the call, so a test can check that the
 * student's loop hands the model the whole transcript each time.
 *
 * <p>A question's harness adapts it to the question's own model interface
 * with a lambda: {@code Model model = model::reply;}.
 *
 * <p>Replies come either from a list (one per call, in order; then the
 * {@link #thenAlways} reply, if any) or from a rule over the transcript.
 * Asking past the end of a list with no {@code thenAlways} fails the test:
 * the student's loop asked the model more often than the scenario allows;
 * so does asking more than {@link #MAX_ASKS} times.
 */
public final class ScriptedModel {

    /**
     * More asks than any scenario needs: past this, the test fails at once,
     * so a loop that never stops fails its own case quickly instead of
     * running until the time limit (and, in the browser, restarting Java).
     */
    public static final int MAX_ASKS = 1000;

    private final List<String> script;
    private final Function<List<String>, String> rule;
    private String always;
    private final List<List<String>> seen = new ArrayList<>();

    private ScriptedModel(List<String> script, Function<List<String>, String> rule) {
        this.script = script;
        this.rule = rule;
    }

    /** Replies with these messages, one per call, in order. */
    public static ScriptedModel of(String... replies) {
        return new ScriptedModel(Arrays.asList(replies), null);
    }

    /** Replies with whatever the rule returns for the transcript it is shown. */
    public static ScriptedModel by(Function<List<String>, String> rule) {
        return new ScriptedModel(List.of(), rule);
    }

    /** Once the listed replies run out, replies with this message every time. */
    public ScriptedModel thenAlways(String reply) {
        this.always = reply;
        return this;
    }

    /** The model's one method: the next message, given the whole transcript so far. */
    public String reply(List<String> transcript) {
        if (transcript == null) {
            throw new AssertionError("the model was given null instead of the transcript");
        }
        if (seen.size() >= MAX_ASKS) {
            throw new AssertionError("the model was asked more than " + MAX_ASKS + " times: the loop does not stop");
        }
        List<String> copy = Collections.unmodifiableList(new ArrayList<>(transcript));
        seen.add(copy);
        if (rule != null) {
            return rule.apply(copy);
        }
        int call = seen.size() - 1;
        if (call < script.size()) {
            return script.get(call);
        }
        if (always != null) {
            return always;
        }
        throw new AssertionError("the model was asked " + seen.size() + " times; this scenario expects at most "
                + script.size());
    }

    /** How many times the model was asked. */
    public int asks() {
        return seen.size();
    }

    /** The transcript as the model saw it on call {@code i} (from 0). */
    public List<String> seen(int i) {
        return seen.get(i);
    }

    /** Checks how many times the model was asked. */
    public void checkAsks(String what, int expected) {
        Check.equal(what + ": how many times the model was asked", expected, asks());
    }

    /**
     * Checks that on every call the model was shown the whole transcript:
     * call i saw exactly the first lines of {@code finalTranscript} up to
     * that point, with nothing missing, reordered or added.
     */
    public void checkSawWholeTranscript(String what, List<String> finalTranscript) {
        for (int i = 0; i < seen.size(); i++) {
            List<String> shown = seen.get(i);
            if (shown.size() > finalTranscript.size()
                    || !shown.equals(finalTranscript.subList(0, shown.size()))) {
                throw new AssertionError(what + ": on ask " + (i + 1) + " the model was not shown the whole transcript so far"
                        + " ==> expected the start of: <" + finalTranscript + "> but was: <" + shown + ">");
            }
            if (i > 0 && shown.size() <= seen.get(i - 1).size()) {
                throw new AssertionError(what + ": on ask " + (i + 1) + " the transcript had not grown since ask " + i
                        + " ==> was: <" + shown + ">");
            }
        }
    }
}
