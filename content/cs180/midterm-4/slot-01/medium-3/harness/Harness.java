import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.RecordingTools;
import sivaku.harness.ScriptedModel;

/** Hidden tests for Scribe.run: a scripted model that records what it was shown, and recording tools. Each public static method is one case. */
public class Harness {

    static Scribe scribe(ScriptedModel model, RecordingTools tools, int maxSteps, int maxLines) {
        return new Scribe(model::reply, tools::run, maxSteps, maxLines);
    }

    static RecordingTools tools() {
        return new RecordingTools().answering(request -> "found " + request);
    }

    static void transcript(String what, Scribe s, String... expected) {
        Check.lines(what + ": the transcript", List.of(expected), s.getTranscript());
    }

    static void shown(String what, ScriptedModel model, int ask, String... expected) {
        Check.lines(what + ": what the model was shown on ask " + (ask + 1), List.of(expected), model.seen(ask));
    }

    public static void sampleFromTheHandout() {
        ScriptedModel model = ScriptedModel.by(t -> {
            String last = t.get(t.size() - 1);
            if (last.startsWith("BRIEF")) {
                return "LOOKUP tide times";
            } else if (last.equals("NOTE found tide times")) {
                return "LOOKUP wind speed";
            } else if (last.equals("NOTE found wind speed")) {
                return "Checking the forecast.";
            }
            return "CONCLUDE sail at noon";
        });
        Scribe s = scribe(model, tools(), 5, 4);
        Check.equal("run(\"plan a sail\")", "sail at noon", s.run("plan a sail"));
        transcript("run(\"plan a sail\")", s, "BRIEF plan a sail", "LOOKUP wind speed", "NOTE found wind speed",
                "Checking the forecast.", "CONCLUDE sail at noon");
        Check.equal("getDropped()", 2, s.getDropped());
    }

    public static void concludeAtOnce() {
        ScriptedModel model = ScriptedModel.of("CONCLUDE nothing to add");
        RecordingTools tools = tools();
        Scribe s = scribe(model, tools, 3, 3);
        Check.equal("result", "nothing to add", s.run("rest"));
        transcript("concluded at once", s, "BRIEF rest", "CONCLUDE nothing to add");
        Check.equal("getDropped()", 0, s.getDropped());
        tools.checkRuns("concluded at once");
    }

    public static void lookupThenConclude() {
        ScriptedModel model = ScriptedModel.of("LOOKUP train times", "CONCLUDE the 9:10");
        RecordingTools tools = new RecordingTools().answering(r -> "8:40, 9:10");
        Scribe s = scribe(model, tools, 4, 10);
        Check.equal("result", "the 9:10", s.run("get to town"));
        transcript("one lookup", s, "BRIEF get to town", "LOOKUP train times", "NOTE 8:40, 9:10", "CONCLUDE the 9:10");
        tools.checkRuns("one lookup", "run(train times)");
        Check.equal("getDropped()", 0, s.getDropped());
    }

    public static void trimsBeforeEachAsk() {
        ScriptedModel model = ScriptedModel.of().thenAlways("LOOKUP more");
        Scribe s = scribe(model, tools(), 6, 3);
        Check.equal("result", "UNFINISHED", s.run("dig"));
        for (int ask = 0; ask < model.asks(); ask++) {
            Check.isTrue("ask " + (ask + 1) + ": the model was shown at most 3 lines, but was shown " + model.seen(ask).size(),
                    model.seen(ask).size() <= 3);
        }
        shown("3 lines at most", model, 1, "BRIEF dig", "LOOKUP more", "NOTE found more");
        shown("3 lines at most", model, 2, "BRIEF dig", "LOOKUP more", "NOTE found more");
    }

    public static void briefNeverDropped() {
        ScriptedModel model = ScriptedModel.of("one", "two", "three", "four", "CONCLUDE done");
        Scribe s = scribe(model, tools(), 5, 2);
        Check.equal("result", "done", s.run("count"));
        for (int ask = 0; ask < model.asks(); ask++) {
            Check.equal("ask " + (ask + 1) + ": the first line shown", "BRIEF count", model.seen(ask).get(0));
        }
        shown("2 lines at most", model, 4, "BRIEF count", "four");
        transcript("2 lines at most", s, "BRIEF count", "four", "CONCLUDE done");
    }

    public static void dropsTheOldest() {
        ScriptedModel model = ScriptedModel.of("LOOKUP a", "LOOKUP b", "LOOKUP c", "CONCLUDE ok");
        Scribe s = scribe(model, tools(), 5, 4);
        Check.equal("result", "ok", s.run("letters"));
        shown("the oldest go first", model, 2, "BRIEF letters", "NOTE found a", "LOOKUP b", "NOTE found b");
        shown("the oldest go first", model, 3, "BRIEF letters", "NOTE found b", "LOOKUP c", "NOTE found c");
        transcript("the oldest go first", s, "BRIEF letters", "NOTE found b", "LOOKUP c", "NOTE found c", "CONCLUDE ok");
    }

    public static void countsDrops() {
        ScriptedModel model = ScriptedModel.of("LOOKUP x", "LOOKUP y", "LOOKUP z", "CONCLUDE fine");
        Scribe s = scribe(model, tools(), 5, 2);
        Check.equal("result", "fine", s.run("count drops"));
        // Before ask 2: 3 lines, drop 1. Before ask 3: 4 lines, drop 2. Before ask 4: 4 lines, drop 2.
        Check.equal("getDropped()", 5, s.getDropped());
        shown("2 lines at most", model, 3, "BRIEF count drops", "NOTE found z");
    }

    public static void eachRunStartsAgain() {
        ScriptedModel model = ScriptedModel.of("a", "b", "c", "CONCLUDE first", "LOOKUP q", "CONCLUDE second");
        Scribe s = scribe(model, tools(), 4, 2);
        Check.equal("first run", "first", s.run("one"));
        Check.equal("getDropped() after the first run", 2, s.getDropped());
        Check.equal("second run", "second", s.run("two"));
        Check.equal("getDropped() after the second run, its own count", 1, s.getDropped());
        transcript("second run", s, "BRIEF two", "NOTE found q", "CONCLUDE second");
    }

    public static void exactlyMaxSteps() {
        ScriptedModel model = ScriptedModel.of().thenAlways("Still reading.");
        RecordingTools tools = tools();
        Scribe s = scribe(model, tools, 4, 10);
        Check.equal("result", "UNFINISHED", s.run("a long book"));
        model.checkAsks("never concluded, 4 steps", 4);
        transcript("never concluded", s, "BRIEF a long book", "Still reading.", "Still reading.", "Still reading.",
                "Still reading.");
        tools.checkRuns("never concluded");
    }

    public static void noTrimAfterTheLastReply() {
        ScriptedModel model = ScriptedModel.of("LOOKUP  wide  gaps ", "LOOKUP last");
        RecordingTools tools = tools();
        Scribe s = scribe(model, tools, 2, 3);
        Check.equal("result", "UNFINISHED", s.run("spaces"));
        tools.checkRuns("spaces kept", "run( wide  gaps )", "run(last)");
        transcript("no trim after the last reply", s, "BRIEF spaces", "LOOKUP  wide  gaps ", "NOTE found  wide  gaps ",
                "LOOKUP last", "NOTE found last");
        Check.equal("getDropped()", 0, s.getDropped());
    }
}
