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
        for (int i = lines.size() - 1; i >= 0; i--) {
            String line = lines.get(i);
            if (line.trim().startsWith("//")) {
                continue;
            }
            for (String word : forbidden) {
                if (line.contains(word)) {
                    return "REJECT line " + (i + 1) + ": " + word;
                }
            }
        }
        return "ACCEPT";
    }
}
