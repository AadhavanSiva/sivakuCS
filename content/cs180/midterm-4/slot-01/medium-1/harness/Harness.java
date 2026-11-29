import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.RecordingApprover;
import sivaku.harness.RecordingTools;
import sivaku.harness.ScriptedModel;

/** Hidden tests for Steward.run: a scripted model, recording tools and a recording approver. Each public static method is one case. */
public class Harness {

    static Steward steward(ScriptedModel model, RecordingTools tools, RecordingApprover approver, int maxSteps) {
        return new Steward(model::reply, tools::run, approver::approves, maxSteps);
    }

    static RecordingTools tools() {
        return new RecordingTools().answering(request -> "done: " + request);
    }

    static void transcript(String what, Steward s, String... expected) {
        Check.lines(what + ": the transcript", List.of(expected), s.getTranscript());
    }

    public static void sampleFromTheHandout() {
        ScriptedModel model = ScriptedModel.of("DO book a table for two", "DO pay the deposit", "DONE table booked");
        Steward s = steward(model, tools(), RecordingApprover.refusing(r -> r.startsWith("pay")), 5);
        Check.equal("run(\"plan dinner\")", "table booked", s.run("plan dinner"));
        transcript("run(\"plan dinner\")", s, "JOB plan dinner", "DO book a table for two", "OK done: book a table for two",
                "DO pay the deposit", "REFUSED pay the deposit", "DONE table booked");
    }

    public static void doneAtOnce() {
        ScriptedModel model = ScriptedModel.of("DONE nothing to do");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.approvingAll();
        Steward s = steward(model, tools, approver, 3);
        Check.equal("result", "nothing to do", s.run("rest"));
        transcript("done at once", s, "JOB rest", "DONE nothing to do");
        approver.checkAsked("done at once");
        tools.checkRuns("done at once");
    }

    public static void approvedRequest() {
        ScriptedModel model = ScriptedModel.of("DO order more paper", "DONE ordered");
        RecordingTools tools = new RecordingTools().answering(r -> "order 118 placed");
        RecordingApprover approver = RecordingApprover.approvingAll();
        Steward s = steward(model, tools, approver, 4);
        Check.equal("result", "ordered", s.run("restock the printer"));
        transcript("an approved request", s, "JOB restock the printer", "DO order more paper", "OK order 118 placed",
                "DONE ordered");
        approver.checkAsked("an approved request", "order more paper");
        tools.checkRuns("an approved request", "run(order more paper)");
    }

    public static void refusedNeverRuns() {
        ScriptedModel model = ScriptedModel.of("DO delete old photos", "DONE kept them");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.refusing(r -> r.startsWith("delete"));
        Steward s = steward(model, tools, approver, 4);
        Check.equal("result", "kept them", s.run("free some space"));
        transcript("a refused request", s, "JOB free some space", "DO delete old photos", "REFUSED delete old photos",
                "DONE kept them");
        approver.checkAsked("a refused request", "delete old photos");
        tools.checkRuns("a refused request");
    }

    public static void refusalsUseSteps() {
        ScriptedModel model = ScriptedModel.of().thenAlways("DO send it to everyone");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.refusing(r -> true);
        Steward s = steward(model, tools, approver, 3);
        Check.equal("result", "TIMED OUT", s.run("share the news"));
        model.checkAsks("three refusals", 3);
        approver.checkAsked("three refusals", "send it to everyone", "send it to everyone", "send it to everyone");
        tools.checkRuns("three refusals");
        Check.equal("lines in the transcript", 7, s.getTranscript().size());
    }

    public static void exactlyMaxSteps() {
        ScriptedModel model = ScriptedModel.of().thenAlways("DO check the mail");
        RecordingTools tools = tools();
        Steward s = steward(model, tools, RecordingApprover.approvingAll(), 4);
        Check.equal("result", "TIMED OUT", s.run("wait for a letter"));
        model.checkAsks("never done, 4 steps", 4);
        tools.checkRuns("never done, 4 steps", "run(check the mail)", "run(check the mail)", "run(check the mail)",
                "run(check the mail)");
        Check.equal("lines in the transcript", 9, s.getTranscript().size());
    }

    public static void requestExactlyAsWritten() {
        ScriptedModel model = ScriptedModel.of("DO water  the ferns ", "DONE ");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.approvingAll();
        Steward s = steward(model, tools, approver, 3);
        Check.equal("result of \"DONE \"", "", s.run("garden"));
        approver.checkAsked("spaces kept", "water  the ferns ");
        tools.checkRuns("spaces kept", "run(water  the ferns )");
        transcript("spaces kept", s, "JOB garden", "DO water  the ferns ", "OK done: water  the ferns ", "DONE ");
    }

    public static void wholeTranscriptEachTime() {
        // This model's next request depends on how long the transcript is, and it answers with the first OK line.
        ScriptedModel model = ScriptedModel.by(t -> t.size() < 6 ? "DO step " + t.size() : "DONE " + t.get(2));
        RecordingTools tools = tools();
        Steward s = steward(model, tools, RecordingApprover.approvingAll(), 5);
        Check.equal("result", "OK done: step 1", s.run("count"));
        model.checkSawWholeTranscript("count", s.getTranscript());
        tools.checkRuns("count", "run(step 1)", "run(step 3)", "run(step 5)");
    }

    public static void otherReplies() {
        ScriptedModel model = ScriptedModel.of("Thinking it over.", "DONE.", "DOING it now", "DONE fine");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.approvingAll();
        Steward s = steward(model, tools, approver, 4);
        Check.equal("result", "fine", s.run("decide"));
        transcript("replies that are neither", s, "JOB decide", "Thinking it over.", "DONE.", "DOING it now", "DONE fine");
        approver.checkAsked("replies that are neither");
    }

    public static void runTwice() {
        ScriptedModel model = ScriptedModel.of("DONE first", "DO a", "DO b", "DONE second");
        Steward s = steward(model, tools(), RecordingApprover.approvingAll(), 3);
        Check.equal("first run", "first", s.run("one"));
        Check.equal("second run, with its own 3 steps", "second", s.run("two"));
        transcript("second run", s, "JOB two", "DO a", "OK done: a", "DO b", "OK done: b", "DONE second");
    }

    public static void approvedAndRefusedMixed() {
        ScriptedModel model = ScriptedModel.of("DO email Sam", "DO email everyone", "DO email Ana", "DONE two sent");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.refusing(r -> r.equals("email everyone"));
        Steward s = steward(model, tools, approver, 4);
        Check.equal("result", "two sent", s.run("send invitations"));
        approver.checkAsked("mixed", "email Sam", "email everyone", "email Ana");
        tools.checkRuns("mixed", "run(email Sam)", "run(email Ana)");
        transcript("mixed", s, "JOB send invitations", "DO email Sam", "OK done: email Sam", "DO email everyone",
                "REFUSED email everyone", "DO email Ana", "OK done: email Ana", "DONE two sent");
    }
}
