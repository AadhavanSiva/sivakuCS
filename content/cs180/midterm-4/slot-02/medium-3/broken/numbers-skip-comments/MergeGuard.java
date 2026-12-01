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
        int counted = 0;
        for (int i = 0; i < lines.size(); i++) {
            String line = lines.get(i);
            if (line.trim().startsWith("//")) {
                continue;
            }
            counted++;
            for (String word : forbidden) {
                if (line.contains(word)) {
                    return "REJECT line " + counted + ": " + word;
                }
            }
        }
        return "ACCEPT";
    }
}
