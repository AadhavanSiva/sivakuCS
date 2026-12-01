// Complete: you do not need to open or change this file.

import java.util.List;

void main() {
    MergeGuard guard = new MergeGuard(List.of("System.exit", "Thread.sleep"));
    List<String> good = List.of("int total = 0;", "// never call System.exit here", "total = total + 1;");
    List<String> bad = List.of("int total = 0;", "if (total < 0) {", "    System.exit(1);", "}");
    IO.println("good: " + guard.check(good));
    IO.println("bad: " + guard.check(bad));
}
