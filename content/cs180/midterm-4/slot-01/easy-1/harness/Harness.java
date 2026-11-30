import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.RecordingTools;
import sivaku.harness.ScriptedModel;

/** Hidden tests for Researcher.run: a scripted model and recording tools. Each public static method is one case. */
public class Harness {

    static Researcher researcher(ScriptedModel model, RecordingTools tools, int maxSteps) {
        return new Researcher(model::reply, tools::run, maxSteps);
    }

    static RecordingTools tools() {
        return new RecordingTools().answering(request -> "notes on " + request);
    }

    static void transcript(String what, Researcher r, String... expected) {
        Check.lines(what + ": the transcript", List.of(expected), r.getTranscript());
    }

    public static void sampleFromTheHandout() {
        ScriptedModel reader = ScriptedModel.by(t -> switch (t.size()) {
            case 1 -> "FETCH moon phases";
            case 3 -> "Reading the notes.";
            default -> "FINISH tides follow the moon";
        });
        Researcher first = researcher(reader, tools(), 4);
        Check.equal("run(\"tides\")", "tides follow the moon", first.run("tides"));
        transcript("run(\"tides\")", first, "TOPIC tides", "FETCH moon phases", "FOUND notes on moon phases",
                "Reading the notes.", "FINISH tides follow the moon");

        ScriptedModel curious = ScriptedModel.of().thenAlways("FETCH more about comets");
        Researcher second = researcher(curious, tools(), 2);
        Check.equal("run(\"comets\") with 2 steps", "GAVE UP", second.run("comets"));
        transcript("run(\"comets\")", second, "TOPIC comets", "FETCH more about comets",
                "FOUND notes on more about comets", "FETCH more about comets", "FOUND notes on more about comets");
    }

    public static void finishAtOnce() {
        ScriptedModel model = ScriptedModel.of("FINISH already known");
        RecordingTools tools = tools();
        Researcher r = researcher(model, tools, 3);
        Check.equal("result", "already known", r.run("the sky"));
        transcript("finished at once", r, "TOPIC the sky", "FINISH already known");
        tools.checkRuns("finished at once");
    }

    public static void fetchThenFinish() {
        ScriptedModel model = ScriptedModel.of("FETCH bus times", "FINISH the 7:15");
        RecordingTools tools = new RecordingTools().answering(r -> "7:15, 7:45, 8:15");
        Researcher r = researcher(model, tools, 5);
        Check.equal("result", "the 7:15", r.run("getting to work"));
        transcript("one request", r, "TOPIC getting to work", "FETCH bus times", "FOUND 7:15, 7:45, 8:15",
                "FINISH the 7:15");
        tools.checkRuns("one request", "run(bus times)");
    }

    public static void exactlyMaxSteps() {
        ScriptedModel model = ScriptedModel.of().thenAlways("FETCH one more page");
        RecordingTools tools = tools();
        Researcher r = researcher(model, tools, 4);
        Check.equal("result", "GAVE UP", r.run("everything"));
        model.checkAsks("never finished, 4 steps", 4);
        tools.checkRuns("never finished, 4 steps", "run(one more page)", "run(one more page)", "run(one more page)",
                "run(one more page)");
        Check.equal("lines in the transcript", 9, r.getTranscript().size());
    }

    public static void otherRepliesUseSteps() {
        ScriptedModel model = ScriptedModel.of().thenAlways("Still thinking.");
        RecordingTools tools = tools();
        Researcher r = researcher(model, tools, 3);
        Check.equal("result", "GAVE UP", r.run("a riddle"));
        model.checkAsks("3 replies that are neither", 3);
        transcript("3 replies that are neither", r, "TOPIC a riddle", "Still thinking.", "Still thinking.",
                "Still thinking.");
        tools.checkRuns("3 replies that are neither");
    }

    public static void requestExactlyAsWritten() {
        ScriptedModel model = ScriptedModel.of("FETCH  old maps ", "FINISH ");
        RecordingTools tools = tools();
        Researcher r = researcher(model, tools, 3);
        Check.equal("result of \"FINISH \"", "", r.run("the coast"));
        tools.checkRuns("spaces kept", "run( old maps )");
        transcript("spaces kept", r, "TOPIC the coast", "FETCH  old maps ", "FOUND notes on  old maps ", "FINISH ");
    }

    public static void wholeTranscriptEachTime() {
        // This model's next request depends on how long the transcript is, and it answers with the first FOUND line.
        ScriptedModel model = ScriptedModel.by(t -> t.size() < 6 ? "FETCH page " + t.size() : "FINISH " + t.get(2));
        RecordingTools tools = tools();
        Researcher r = researcher(model, tools, 5);
        Check.equal("result", "FOUND notes on page 1", r.run("a book"));
        model.checkSawWholeTranscript("a book", r.getTranscript());
        tools.checkRuns("a book", "run(page 1)", "run(page 3)", "run(page 5)");
    }

    public static void nearMisses() {
        ScriptedModel model = ScriptedModel.of("FINISHED soon", "FETCHING it", "FINISH.", "fetch lower case", "FINISH done");
        RecordingTools tools = tools();
        Researcher r = researcher(model, tools, 5);
        Check.equal("result", "done", r.run("spelling"));
        transcript("replies that are neither", r, "TOPIC spelling", "FINISHED soon", "FETCHING it", "FINISH.",
                "fetch lower case", "FINISH done");
        tools.checkRuns("replies that are neither");
    }

    public static void runTwice() {
        ScriptedModel model = ScriptedModel.of("FINISH first", "FETCH a", "FETCH b", "FINISH second");
        RecordingTools tools = tools();
        Researcher r = researcher(model, tools, 3);
        Check.equal("first run", "first", r.run("one"));
        Check.equal("second run, with its own 3 steps", "second", r.run("two"));
        transcript("second run", r, "TOPIC two", "FETCH a", "FOUND notes on a", "FETCH b", "FOUND notes on b",
                "FINISH second");
    }

    public static void severalFetches() {
        ScriptedModel model = ScriptedModel.of("FETCH flour", "FETCH sugar", "Mixing.", "FETCH eggs", "FINISH a cake");
        RecordingTools tools = new RecordingTools().answering(r -> r.length() + " letters");
        Researcher r = researcher(model, tools, 6);
        Check.equal("result", "a cake", r.run("baking"));
        transcript("several requests", r, "TOPIC baking", "FETCH flour", "FOUND 5 letters", "FETCH sugar",
                "FOUND 5 letters", "Mixing.", "FETCH eggs", "FOUND 4 letters", "FINISH a cake");
        tools.checkRuns("several requests", "run(flour)", "run(sugar)", "run(eggs)");
    }
}
