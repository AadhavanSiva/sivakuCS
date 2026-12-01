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
        int number = 0;
        for (String line : lines) {
            number++;
            int start = 0;
            while (start < line.length() && line.charAt(start) == ' ') {
                start++;
            }
            boolean comment = line.startsWith("//", start);
            if (!comment) {
                String found = firstForbidden(line);
                if (found != null) {
                    return "REJECT line " + number + ": " + found;
                }
            }
        }
        return "ACCEPT";
    }

    /** The first forbidden word, in the contract's order, that the line contains, or null. */
    private String firstForbidden(String line) {
        for (int w = 0; w < forbidden.size(); w++) {
            if (line.indexOf(forbidden.get(w)) >= 0) {
                return forbidden.get(w);
            }
        }
        return null;
    }
}
