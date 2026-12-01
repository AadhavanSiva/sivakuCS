import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.RecordingApprover;
import sivaku.harness.RecordingTools;
import sivaku.harness.ScriptedModel;

/** Hidden tests for Caretaker.run: a scripted model, recording tools and a recording approver. Each public static method is one case. */
public class Harness {

    static Caretaker caretaker(ScriptedModel model, RecordingTools tools, RecordingApprover approver, int maxSteps, int maxActions) {
        return new Caretaker(model::reply, tools::run, approver::approves, maxSteps, maxActions);
    }

    static RecordingTools tools() {
        return new RecordingTools().answering(request -> "done: " + request);
    }

    static void transcript(String what, Caretaker c, String... expected) {
        Check.lines(what + ": the transcript", List.of(expected), c.getTranscript());
    }

    public static void sampleFromTheHandout() {
        ScriptedModel model = ScriptedModel.by(t -> switch (t.size()) {
            case 1 -> "ACTION fill the can";
            case 3 -> "ACTION order a new hose";
            case 5 -> "ACTION water the ferns";
            case 7 -> "ACTION water the roses";
            default -> "REPORT plants watered";
        });
        RecordingTools tools = tools();
        Caretaker c = caretaker(model, tools, RecordingApprover.refusing(r -> r.startsWith("order")), 8, 2);
        Check.equal("run(\"water the plants\")", "OVER BUDGET", c.run("water the plants"));
        transcript("run(\"water the plants\")", c, "ERRAND water the plants", "ACTION fill the can",
                "OUTCOME done: fill the can", "ACTION order a new hose", "VETOED order a new hose", "ACTION water the ferns",
                "OUTCOME done: water the ferns", "ACTION water the roses");
        tools.checkRuns("run(\"water the plants\")", "run(fill the can)", "run(water the ferns)");
    }

    public static void reportAtOnce() {
        ScriptedModel model = ScriptedModel.of("REPORT nothing needed");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.approvingAll();
        Caretaker c = caretaker(model, tools, approver, 3, 2);
        Check.equal("result", "nothing needed", c.run("check the mail"));
        transcript("reported at once", c, "ERRAND check the mail", "REPORT nothing needed");
        approver.checkAsked("reported at once");
        tools.checkRuns("reported at once");
    }

    public static void vetoesCostNothing() {
        ScriptedModel model = ScriptedModel.of("ACTION buy a lamp", "ACTION buy a rug", "ACTION hang a picture", "REPORT room done");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.refusing(r -> r.startsWith("buy"));
        Caretaker c = caretaker(model, tools, approver, 5, 1);
        Check.equal("result, with a budget of 1", "room done", c.run("tidy the room"));
        approver.checkAsked("two vetoes, then one action", "buy a lamp", "buy a rug", "hang a picture");
        tools.checkRuns("two vetoes, then one action", "run(hang a picture)");
        transcript("two vetoes, then one action", c, "ERRAND tidy the room", "ACTION buy a lamp", "VETOED buy a lamp",
                "ACTION buy a rug", "VETOED buy a rug", "ACTION hang a picture", "OUTCOME done: hang a picture",
                "REPORT room done");
    }

    public static void exactlyMaxActions() {
        ScriptedModel model = ScriptedModel.of().thenAlways("ACTION sweep");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.approvingAll();
        Caretaker c = caretaker(model, tools, approver, 10, 3);
        Check.equal("result, with a budget of 3", "OVER BUDGET", c.run("clean"));
        tools.checkRuns("a budget of 3", "run(sweep)", "run(sweep)", "run(sweep)");
        model.checkAsks("a budget of 3", 4);
        // The fourth request is asked about, then not carried out.
        approver.checkAsked("a budget of 3", "sweep", "sweep", "sweep", "sweep");
        transcript("a budget of 3", c, "ERRAND clean", "ACTION sweep", "OUTCOME done: sweep", "ACTION sweep",
                "OUTCOME done: sweep", "ACTION sweep", "OUTCOME done: sweep", "ACTION sweep");
    }

    public static void zeroBudget() {
        ScriptedModel model = ScriptedModel.of("ACTION call the plumber", "ACTION open the door", "REPORT ok");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.refusing(r -> r.startsWith("call"));
        Caretaker c = caretaker(model, tools, approver, 5, 0);
        Check.equal("result, with a budget of 0", "OVER BUDGET", c.run("let them in"));
        tools.checkRuns("a budget of 0");
        transcript("a budget of 0", c, "ERRAND let them in", "ACTION call the plumber", "VETOED call the plumber",
                "ACTION open the door");
    }

    public static void budgetPerRun() {
        ScriptedModel model = ScriptedModel.of("ACTION a", "ACTION b", "REPORT first", "ACTION c", "ACTION d", "REPORT second");
        RecordingTools tools = tools();
        Caretaker c = caretaker(model, tools, RecordingApprover.approvingAll(), 4, 2);
        Check.equal("first run, budget 2", "first", c.run("one"));
        Check.equal("second run, with its own budget of 2", "second", c.run("two"));
        tools.checkRuns("two runs", "run(a)", "run(b)", "run(c)", "run(d)");
        transcript("second run", c, "ERRAND two", "ACTION c", "OUTCOME done: c", "ACTION d", "OUTCOME done: d",
                "REPORT second");
    }

    public static void stepsStillLimit() {
        ScriptedModel model = ScriptedModel.of().thenAlways("ACTION check the oven");
        RecordingTools tools = tools();
        Caretaker c = caretaker(model, tools, RecordingApprover.approvingAll(), 3, 10);
        Check.equal("result, 3 steps and a budget of 10", "NO REPORT", c.run("bake"));
        model.checkAsks("3 steps", 3);
        tools.checkRuns("3 steps", "run(check the oven)", "run(check the oven)", "run(check the oven)");
        Check.equal("lines in the transcript", 7, c.getTranscript().size());
    }

    public static void vetoesUseSteps() {
        ScriptedModel model = ScriptedModel.of().thenAlways("ACTION sell the car");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.refusing(r -> true);
        Caretaker c = caretaker(model, tools, approver, 3, 1);
        Check.equal("result", "NO REPORT", c.run("save money"));
        model.checkAsks("three vetoes", 3);
        approver.checkAsked("three vetoes", "sell the car", "sell the car", "sell the car");
        tools.checkRuns("three vetoes");
        Check.equal("lines in the transcript", 7, c.getTranscript().size());
    }

    public static void wholeTranscriptEachTime() {
        ScriptedModel model = ScriptedModel.by(t -> t.size() < 6 ? "ACTION step " + t.size() : "REPORT " + t.get(2));
        RecordingTools tools = tools();
        Caretaker c = caretaker(model, tools, RecordingApprover.approvingAll(), 5, 5);
        Check.equal("result", "OUTCOME done: step 1", c.run("count"));
        model.checkSawWholeTranscript("count", c.getTranscript());
        tools.checkRuns("count", "run(step 1)", "run(step 3)", "run(step 5)");
    }

    public static void otherReplies() {
        ScriptedModel model = ScriptedModel.of("Let me think.", "ACTION  feed the cat ", "REPORTED", "ACTIONS", "REPORT ");
        RecordingTools tools = tools();
        RecordingApprover approver = RecordingApprover.approvingAll();
        Caretaker c = caretaker(model, tools, approver, 5, 1);
        Check.equal("result of \"REPORT \"", "", c.run("pets"));
        approver.checkAsked("spaces kept", " feed the cat ");
        tools.checkRuns("spaces kept", "run( feed the cat )");
        transcript("replies that are neither", c, "ERRAND pets", "Let me think.", "ACTION  feed the cat ",
                "OUTCOME done:  feed the cat ", "REPORTED", "ACTIONS", "REPORT ");
    }
}
