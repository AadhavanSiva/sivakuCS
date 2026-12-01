import java.util.HashMap;
import java.util.List;
import java.util.Map;
import sivaku.harness.Check;
import sivaku.harness.RecordingTools;
import sivaku.harness.ScriptedModel;

/** Hidden tests for Fixer.run: a scripted model and recording tools that fail a set number of times. Each public static method is one case. */
public class Harness {

    static Fixer fixer(ScriptedModel model, RecordingTools tools, int maxSteps, int maxRetries) {
        return new Fixer(model::reply, tools::run, maxSteps, maxRetries);
    }

    /**
     * Tools where each request fails its first `failures` tries, with the
     * messages "fail 1", "fail 2", ... for that request, then returns "ok: " and the request.
     */
    static RecordingTools failing(int failures) {
        Map<String, Integer> tries = new HashMap<>();
        return new RecordingTools().answering(request -> {
            int n = tries.merge(request, 1, Integer::sum);
            if (n <= failures) {
                throw new RuntimeException("fail " + n);
            }
            return "ok: " + request;
        });
    }

    static void transcript(String what, Fixer f, String... expected) {
        Check.lines(what + ": the transcript", List.of(expected), f.getTranscript());
    }

    public static void sampleFromTheHandout() {
        ScriptedModel model = ScriptedModel.by(t -> t.size() == 1 ? "TRY fetch the logs" : "SOLVED the disk was full");
        int[] runs = {0};
        RecordingTools tools = new RecordingTools().answering(request -> {
            runs[0]++;
            if (runs[0] == 1) {
                throw new RuntimeException("timed out");
            }
            return "disk 100% full";
        });
        Fixer f = fixer(model, tools, 6, 2);
        Check.equal("run(\"site is down\")", "the disk was full", f.run("site is down"));
        transcript("run(\"site is down\")", f, "PROBLEM site is down", "TRY fetch the logs", "GOT disk 100% full",
                "SOLVED the disk was full");
        tools.checkRuns("run(\"site is down\")", "run(fetch the logs)", "run(fetch the logs)");
    }

    public static void solvedAtOnce() {
        ScriptedModel model = ScriptedModel.of("SOLVED it was unplugged");
        RecordingTools tools = failing(0);
        Fixer f = fixer(model, tools, 3, 2);
        Check.equal("result", "it was unplugged", f.run("no power"));
        transcript("solved at once", f, "PROBLEM no power", "SOLVED it was unplugged");
        tools.checkRuns("solved at once");
    }

    public static void worksFirstTime() {
        ScriptedModel model = ScriptedModel.of("TRY restart the router", "SOLVED back online");
        RecordingTools tools = failing(0);
        Fixer f = fixer(model, tools, 4, 3);
        Check.equal("result", "back online", f.run("no internet"));
        transcript("works first time", f, "PROBLEM no internet", "TRY restart the router", "GOT ok: restart the router",
                "SOLVED back online");
        tools.checkRuns("works first time", "run(restart the router)");
    }

    public static void retriesUntilItWorks() {
        ScriptedModel model = ScriptedModel.of("TRY reboot", "SOLVED fixed");
        RecordingTools tools = failing(2);
        Fixer f = fixer(model, tools, 6, 3);
        Check.equal("result", "fixed", f.run("frozen screen"));
        transcript("two failures, then it works", f, "PROBLEM frozen screen", "TRY reboot", "GOT ok: reboot", "SOLVED fixed");
        tools.checkRuns("two failures, then it works", "run(reboot)", "run(reboot)", "run(reboot)");
    }

    public static void givesUpAfterMaxRetries() {
        ScriptedModel model = ScriptedModel.of("TRY clear the cache", "TRY reload", "SOLVED reloaded");
        // Each request fails 3 times. With 2 retries, "clear the cache" fails for good (fail 3);
        // "reload" gets its own 2 retries, and fails for good too.
        RecordingTools tools = failing(3);
        Fixer f = fixer(model, tools, 10, 2);
        Check.equal("result", "reloaded", f.run("slow page"));
        transcript("2 retries each", f, "PROBLEM slow page", "TRY clear the cache", "FAILED fail 3", "TRY reload",
                "FAILED fail 3", "SOLVED reloaded");
        tools.checkRuns("2 retries each", "run(clear the cache)", "run(clear the cache)", "run(clear the cache)",
                "run(reload)", "run(reload)", "run(reload)");
        model.checkAsks("2 retries each", 3);
        // Retries are counted for each request: one that fails once still works after another used up its retries.
        ScriptedModel next = ScriptedModel.of("TRY a", "TRY b", "SOLVED done");
        Map<String, Integer> fails = Map.of("a", 5, "b", 1);
        Map<String, Integer> tries = new HashMap<>();
        RecordingTools mixed = new RecordingTools().answering(request -> {
            int n = tries.merge(request, 1, Integer::sum);
            if (n <= fails.get(request)) {
                throw new RuntimeException(request + " failed " + n);
            }
            return "ok: " + request;
        });
        Fixer g = fixer(next, mixed, 10, 2);
        Check.equal("result", "done", g.run("two requests"));
        transcript("retries for each request", g, "PROBLEM two requests", "TRY a", "FAILED a failed 3", "TRY b", "GOT ok: b",
                "SOLVED done");
    }

    public static void retriesUseSteps() {
        ScriptedModel model = ScriptedModel.of().thenAlways("TRY ping");
        RecordingTools tools = failing(100);
        Fixer f = fixer(model, tools, 4, 5);
        Check.equal("result, 4 steps", "STUCK", f.run("no reply"));
        // Ask (step 1), then 3 retries (steps 2 to 4): no step is left for another retry or ask.
        model.checkAsks("4 steps", 1);
        tools.checkRuns("4 steps", "run(ping)", "run(ping)", "run(ping)", "run(ping)");
        transcript("4 steps", f, "PROBLEM no reply", "TRY ping", "FAILED fail 4");
    }

    public static void noRetriesAllowed() {
        ScriptedModel model = ScriptedModel.of("TRY print", "SOLVED out of paper");
        RecordingTools tools = failing(1);
        Fixer f = fixer(model, tools, 5, 0);
        Check.equal("result", "out of paper", f.run("printer"));
        transcript("no retries", f, "PROBLEM printer", "TRY print", "FAILED fail 1", "SOLVED out of paper");
        tools.checkRuns("no retries", "run(print)");
    }

    public static void sameRequestExactly() {
        ScriptedModel model = ScriptedModel.of("TRY  restart  the server ", "SOLVED ");
        RecordingTools tools = failing(1);
        Fixer f = fixer(model, tools, 5, 2);
        Check.equal("result of \"SOLVED \"", "", f.run("down"));
        tools.checkRuns("spaces kept", "run( restart  the server )", "run( restart  the server )");
        transcript("spaces kept", f, "PROBLEM down", "TRY  restart  the server ", "GOT ok:  restart  the server ", "SOLVED ");
    }

    public static void wholeTranscriptAndSteps() {
        ScriptedModel model = ScriptedModel.by(t -> "TRY step " + t.size());
        RecordingTools tools = failing(0);
        Fixer f = fixer(model, tools, 5, 2);
        Check.equal("result, never solved", "STUCK", f.run("count"));
        model.checkAsks("5 steps, no failures", 5);
        model.checkSawWholeTranscript("count", f.getTranscript());
        Check.equal("lines in the transcript", 11, f.getTranscript().size());
    }

    public static void runTwice() {
        ScriptedModel model = ScriptedModel.of("TRY x", "SOLVED first", "TRY x", "SOLVED second");
        RecordingTools tools = failing(2);
        Fixer f = fixer(model, tools, 4, 2);
        // First run: ask, 2 retries, ask = 4 steps. Second run: its own 4 steps; x now works at once.
        Check.equal("first run", "first", f.run("one"));
        Check.equal("second run", "second", f.run("two"));
        transcript("second run", f, "PROBLEM two", "TRY x", "GOT ok: x", "SOLVED second");
        tools.checkRuns("two runs", "run(x)", "run(x)", "run(x)", "run(x)");
    }
}
