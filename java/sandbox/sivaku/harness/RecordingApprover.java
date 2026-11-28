package sivaku.harness;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.function.Predicate;

/**
 * A fake approver for agent-harness questions: says yes or no to each
 * request by a rule, and records every request it was asked about, in
 * order. Adapted to a question's interface with a lambda:
 * {@code Approver approver = fake::approves;}.
 */
public final class RecordingApprover {

    private final Predicate<String> rule;
    private final List<String> asked = new ArrayList<>();

    private RecordingApprover(Predicate<String> rule) {
        this.rule = rule;
    }

    /** Approves every request. */
    public static RecordingApprover approvingAll() {
        return new RecordingApprover(request -> true);
    }

    /** Refuses the requests the rule matches, and approves the rest. */
    public static RecordingApprover refusing(Predicate<String> refused) {
        return new RecordingApprover(refused.negate());
    }

    public boolean approves(String request) {
        asked.add(request);
        return rule.test(request);
    }

    /** Every request asked about, in order. */
    public List<String> asked() {
        return List.copyOf(asked);
    }

    public void checkAsked(String what, String... expected) {
        Check.lines(what + ": the requests the approver was asked about", Arrays.asList(expected), asked);
    }
}
