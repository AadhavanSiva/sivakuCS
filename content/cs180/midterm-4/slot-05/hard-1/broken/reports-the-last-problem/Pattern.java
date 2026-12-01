/** Checks the brackets in a pattern. */
public class Pattern {
    /**
     * Where the brackets in the pattern first go wrong, as described in the question.
     *
     * @return the index of the first problem, the length if a bracket is left open, or -1
     */
    public static int firstProblem(String pattern) {
        Stack open = new LinkedStack();
        int problem = -1;
        for (int i = 0; i < pattern.length(); i++) {
            char c = pattern.charAt(i);
            if (c == '(' || c == '[' || c == '<') {
                open.push(c);
            } else if (c == ')' || c == ']' || c == '>') {
                if (open.isEmpty() || open.pop() != opener(c)) {
                    problem = i;
                }
            }
        }
        if (problem >= 0) {
            return problem;
        }
        if (!open.isEmpty()) {
            return pattern.length();
        }
        return -1;
    }

    /** The opening bracket that a closing bracket closes. */
    private static char opener(char closer) {
        if (closer == ')') {
            return '(';
        }
        if (closer == ']') {
            return '[';
        }
        return '<';
    }
}
