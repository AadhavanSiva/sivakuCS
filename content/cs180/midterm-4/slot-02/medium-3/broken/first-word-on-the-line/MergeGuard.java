import java.util.List;

/** Checks an agent's code against a contract of forbidden words. */
public class MergeGuard {
    private final List<String> forbidden;

    public MergeGuard(List<String> forbidden) {
        this.forbidden = forbidden;
    }

    /**
     * Checks the lines against the contract, as described in the question.
     *
     * @return "ACCEPT", or "REJECT line N: W"
     */
    public String check(List<String> lines) {
        for (int i = 0; i < lines.size(); i++) {
            String line = lines.get(i);
            if (line.trim().startsWith("//")) {
                continue;
            }
            String first = null;
            int at = -1;
            for (String word : forbidden) {
                int found = line.indexOf(word);
                if (found >= 0 && (at < 0 || found < at)) {
                    first = word;
                    at = found;
                }
            }
            if (first != null) {
                return "REJECT line " + (i + 1) + ": " + first;
            }
        }
        return "ACCEPT";
    }
}
