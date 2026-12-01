import java.util.List;
import sivaku.harness.Check;

/** Hidden tests for MergeGuard.check: a table of contracts, files and verdicts. Each public static method is one case. */
public class Harness {

    static final List<String> EXIT_SLEEP = List.of("System.exit", "Thread.sleep");

    static void verdict(List<String> contract, List<String> lines, String expected) {
        String actual;
        try {
            actual = new MergeGuard(contract).check(lines);
        } catch (RuntimeException e) {
            throw new AssertionError("check(" + lines + ") with the contract " + contract + " threw " + e);
        }
        Check.equal("check(" + lines + ") with the contract " + contract, expected, actual);
    }

    public static void sampleFromTheHandout() {
        verdict(EXIT_SLEEP, List.of("int total = 0;", "// never call System.exit here", "total = total + 1;"), "ACCEPT");
        verdict(EXIT_SLEEP, List.of("int total = 0;", "if (total < 0) {", "    System.exit(1);", "}"),
                "REJECT line 3: System.exit");
    }

    public static void cleanFileAccepted() {
        verdict(EXIT_SLEEP, List.of("int a = 1;", "int b = a * 2;", "IO.println(b);"), "ACCEPT");
        verdict(EXIT_SLEEP, List.of("String exit = \"System\";", "sleep();"), "ACCEPT");
    }

    public static void lineNumbersFromOne() {
        verdict(EXIT_SLEEP, List.of("Thread.sleep(100);"), "REJECT line 1: Thread.sleep");
        verdict(EXIT_SLEEP, List.of("a();", "b();", "c();", "d();", "System.exit(0);"), "REJECT line 5: System.exit");
    }

    public static void commentLinesIgnored() {
        verdict(EXIT_SLEEP, List.of("// System.exit(0);", "    // Thread.sleep(5);", "x = 1;"), "ACCEPT");
        verdict(EXIT_SLEEP, List.of("  //System.exit", "//", "        // Thread.sleep"), "ACCEPT");
        // Comment lines still count when numbering.
        verdict(EXIT_SLEEP, List.of("// one", "    // two", "Thread.sleep(1);"), "REJECT line 3: Thread.sleep");
    }

    public static void codeBeforeACommentCounts() {
        verdict(EXIT_SLEEP, List.of("x = 1;", "y = 2; // then System.exit"), "REJECT line 2: System.exit");
        verdict(EXIT_SLEEP, List.of("Thread.sleep(9); // wait a bit"), "REJECT line 1: Thread.sleep");
        verdict(EXIT_SLEEP, List.of("/ System.exit"), "REJECT line 1: System.exit");
    }

    public static void theFirstLineWins() {
        verdict(EXIT_SLEEP, List.of("ok();", "Thread.sleep(1);", "System.exit(2);"), "REJECT line 2: Thread.sleep");
        verdict(EXIT_SLEEP, List.of("// System.exit", "System.exit(3);", "Thread.sleep(4);"), "REJECT line 2: System.exit");
    }

    public static void contractOrderOnALine() {
        verdict(EXIT_SLEEP, List.of("Thread.sleep(1); System.exit(0);"), "REJECT line 1: System.exit");
        verdict(List.of("delete", "drop"), List.of("drop(); delete();"), "REJECT line 1: delete");
        verdict(List.of("drop", "delete"), List.of("drop(); delete();"), "REJECT line 1: drop");
    }

    public static void caseMatters() {
        verdict(EXIT_SLEEP, List.of("system.exit(0);", "THREAD.SLEEP(1);"), "ACCEPT");
        verdict(List.of("TODO"), List.of("// TODO later", "int todo = 0; // todo", "x = 1; /* TODO */"), "REJECT line 3: TODO");
    }

    public static void emptyAndOtherContracts() {
        verdict(EXIT_SLEEP, List.of(), "ACCEPT");
        verdict(List.of(), List.of("System.exit(0);"), "ACCEPT");
        verdict(List.of("password", "secret"), List.of("String user = \"ann\";", "String secret = \"x\";", "// password"),
                "REJECT line 2: secret");
    }
}
