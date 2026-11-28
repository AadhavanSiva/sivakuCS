import java.util.List;
import sivaku.harness.Check;
import sivaku.harness.RecordingTools;
import sivaku.harness.ScriptedModel;

/** Hidden tests for Assistant.run: a scripted model and recording tools. Each public static method is one case. */
public class Harness {

    /** The question's Toolbox over the recording fake: each lookup and use is recorded. */
    static Toolbox toolbox(RecordingTools tools) {
        return name -> tools.has(name) ? input -> tools.use(name, input) : null;
    }

    static Assistant assistant(ScriptedModel model, RecordingTools tools, int maxSteps) {
        return new Assistant(model::reply, toolbox(tools), maxSteps);
    }

    static void transcript(String what, Assistant a, String... expected) {
        Check.lines(what + ": the transcript", List.of(expected), a.getTranscript());
    }

    public static void sampleFromTheHandout() {
        ScriptedModel model = ScriptedModel.of("USE upper quiet please", "USE lower x", "ANSWER QUIET PLEASE");
        RecordingTools tools = new RecordingTools().add("upper", String::toUpperCase);
        Assistant a = assistant(model, tools, 5);
        Check.equal("run(\"shout quiet please\")", "QUIET PLEASE", a.run("shout quiet please"));
        transcript("run(\"shout quiet please\")", a, "GOAL shout quiet please", "USE upper quiet please",
                "OUTPUT QUIET PLEASE", "USE lower x", "ERROR no tool named lower", "ANSWER QUIET PLEASE");
    }

    public static void answerAtOnce() {
        ScriptedModel model = ScriptedModel.of("ANSWER 42");
        RecordingTools tools = new RecordingTools().add("calc", s -> "0");
        Assistant a = assistant(model, tools, 3);
        Check.equal("result", "42", a.run("what is six times seven"));
        transcript("answer at once", a, "GOAL what is six times seven", "ANSWER 42");
        model.checkAsks("answer at once", 1);
        tools.checkRuns("answer at once");
    }

    public static void replyBeforeOutput() {
        ScriptedModel model = ScriptedModel.of("USE weather Lafayette", "USE weather Gary", "ANSWER both mild");
        RecordingTools tools = new RecordingTools().add("weather", city -> "12C in " + city);
        Assistant a = assistant(model, tools, 6);
        Check.equal("result", "both mild", a.run("compare two towns"));
        transcript("two tool uses", a, "GOAL compare two towns", "USE weather Lafayette", "OUTPUT 12C in Lafayette",
                "USE weather Gary", "OUTPUT 12C in Gary", "ANSWER both mild");
        tools.checkRuns("two tool uses", "weather(Lafayette)", "weather(Gary)");
    }

    public static void inputAfterOneSpace() {
        ScriptedModel model = ScriptedModel.of("USE search red kites  nesting", "USE clock", "ANSWER March to May");
        RecordingTools tools = new RecordingTools().add("search", q -> "found " + q.length()).add("clock", q -> "[" + q + "]");
        Assistant a = assistant(model, tools, 5);
        Check.equal("result", "March to May", a.run("when do kites nest"));
        tools.checkRuns("inputs", "search(red kites  nesting)", "clock()");
        transcript("inputs", a, "GOAL when do kites nest", "USE search red kites  nesting", "OUTPUT found 18",
                "USE clock", "OUTPUT []", "ANSWER March to May");
    }

    public static void missingTool() {
        ScriptedModel model = ScriptedModel.of("USE translate hola", "USE dictionary hola", "ANSWER hello");
        RecordingTools tools = new RecordingTools().add("dictionary", w -> "hello");
        Assistant a = assistant(model, tools, 4);
        Check.equal("result", "hello", a.run("translate hola"));
        transcript("a tool that does not exist", a, "GOAL translate hola", "USE translate hola",
                "ERROR no tool named translate", "USE dictionary hola", "OUTPUT hello", "ANSWER hello");
        tools.checkRuns("a tool that does not exist", "dictionary(hola)");
    }

    public static void failingTool() {
        ScriptedModel model = ScriptedModel.of("USE save notes.txt", "USE save notes.txt", "ANSWER could not save");
        RecordingTools tools = new RecordingTools().failing("save", "disk full");
        Assistant a = assistant(model, tools, 4);
        Check.equal("result", "could not save", a.run("save my notes"));
        transcript("a tool that fails", a, "GOAL save my notes", "USE save notes.txt", "ERROR disk full",
                "USE save notes.txt", "ERROR disk full", "ANSWER could not save");
    }

    public static void exactlyMaxSteps() {
        ScriptedModel model = ScriptedModel.of().thenAlways("USE ping");
        RecordingTools tools = new RecordingTools().add("ping", s -> "pong");
        Assistant a = assistant(model, tools, 4);
        Check.equal("result", "OUT OF STEPS", a.run("keep pinging"));
        model.checkAsks("never answers, 4 steps", 4);
        Check.equal("lines in the transcript", 9, a.getTranscript().size());
        tools.checkRuns("never answers, 4 steps", "ping()", "ping()", "ping()", "ping()");
    }

    public static void errorsUseSteps() {
        ScriptedModel model = ScriptedModel.of("USE nothing", "USE broken", "ANSWER done");
        RecordingTools tools = new RecordingTools().failing("broken", "no");
        Assistant a = assistant(model, tools, 2);
        Check.equal("two steps, both errors", "OUT OF STEPS", a.run("try"));
        model.checkAsks("two steps, both errors", 2);
        transcript("two steps, both errors", a, "GOAL try", "USE nothing", "ERROR no tool named nothing", "USE broken",
                "ERROR no");
    }

    public static void wholeTranscriptEachTime() {
        // This model answers with the first OUTPUT it can see, so it needs the whole transcript.
        ScriptedModel model = ScriptedModel.by(t -> {
            if (t.size() < 6) {
                return "USE count " + t.size();
            }
            return "ANSWER " + t.get(2).substring("OUTPUT ".length());
        });
        RecordingTools tools = new RecordingTools().add("count", s -> "seen " + s);
        Assistant a = assistant(model, tools, 5);
        Check.equal("result", "seen 1", a.run("count lines"));
        model.checkSawWholeTranscript("count lines", a.getTranscript());
        model.checkAsks("count lines", 4);
    }

    public static void otherReplies() {
        ScriptedModel model = ScriptedModel.of("Let me think.", "ANSWERS are hard", "ANSWER 7");
        RecordingTools tools = new RecordingTools();
        Assistant a = assistant(model, tools, 3);
        Check.equal("result", "7", a.run("pick a number"));
        transcript("replies that are neither", a, "GOAL pick a number", "Let me think.", "ANSWERS are hard", "ANSWER 7");
    }

    public static void runTwice() {
        ScriptedModel model = ScriptedModel.of("USE echo a", "ANSWER first", "USE echo b", "USE echo c", "ANSWER second");
        RecordingTools tools = new RecordingTools().add("echo", s -> s);
        Assistant a = assistant(model, tools, 3);
        Check.equal("first run", "first", a.run("one"));
        Check.equal("second run, with its own 3 steps", "second", a.run("two"));
        transcript("second run", a, "GOAL two", "USE echo b", "OUTPUT b", "USE echo c", "OUTPUT c", "ANSWER second");
    }
}
