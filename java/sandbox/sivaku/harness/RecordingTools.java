package sivaku.harness;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

/**
 * Fake tools for agent-harness questions: each call is recorded, in order,
 * so a test can check exactly which tools ran and with what (and that a
 * refused request never ran).
 *
 * <p>Two shapes, adapted to a question's own interfaces with lambdas:
 * <ul>
 * <li>one tool runner: {@code Tools tools = fake::run;} records
 *     {@code run(<request>)};</li>
 * <li>a toolbox of named tools: {@code fake.has(name)} records
 *     {@code find(<name>)}, and {@code fake.use(name, input)} records
 *     {@code <name>(<input>)} and returns the tool's text, or throws a
 *     RuntimeException for a tool added with {@link #failing}.</li>
 * </ul>
 */
public final class RecordingTools {

    private final Map<String, Function<String, String>> tools = new LinkedHashMap<>();
    private final Map<String, String> failures = new LinkedHashMap<>();
    private Function<String, String> runner = request -> "done: " + request;
    private final List<String> calls = new ArrayList<>();

    /** A named tool that returns {@code result(input)}. */
    public RecordingTools add(String name, Function<String, String> result) {
        tools.put(name, result);
        return this;
    }

    /** A named tool that always throws a RuntimeException with this message. */
    public RecordingTools failing(String name, String message) {
        failures.put(name, message);
        return this;
    }

    /** For the one-runner shape: what {@link #run} returns for a request. */
    public RecordingTools answering(Function<String, String> result) {
        this.runner = result;
        return this;
    }

    /** One tool runner: runs the request and returns its text. */
    public String run(String request) {
        calls.add("run(" + request + ")");
        return runner.apply(request);
    }

    /** Toolbox: whether a tool with this name exists. */
    public boolean has(String name) {
        calls.add("find(" + name + ")");
        return tools.containsKey(name) || failures.containsKey(name);
    }

    /** Toolbox: uses the named tool on the input. */
    public String use(String name, String input) {
        calls.add(name + "(" + input + ")");
        if (failures.containsKey(name)) {
            throw new RuntimeException(failures.get(name));
        }
        Function<String, String> tool = tools.get(name);
        if (tool == null) {
            throw new AssertionError("the tool " + name + " was used, but it does not exist");
        }
        return tool.apply(input);
    }

    /** Every call so far, lookups included, in order. */
    public List<String> calls() {
        return List.copyOf(calls);
    }

    /** Checks the tool runs (run(...) or name(...), not lookups), in order. */
    public void checkRuns(String what, String... expected) {
        List<String> runs = calls.stream().filter(c -> !c.startsWith("find(")).toList();
        Check.lines(what + ": the tools that ran", Arrays.asList(expected), runs);
    }
}
