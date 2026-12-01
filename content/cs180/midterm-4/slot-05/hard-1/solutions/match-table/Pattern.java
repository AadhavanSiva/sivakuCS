/** Checks the brackets in a pattern. */
public class Pattern {
    /**
     * Where the brackets in the pattern first go wrong, as described in the question.
     *
     * @return the index of the first problem, the length if a bracket is left open, or -1
     */
    public static int firstProblem(String pattern) {
        String opens = "([<";
        String closes = ")]>";
        Stack open = new LinkedStack();
        int i = 0;
        for (char c : pattern.toCharArray()) {
            if (opens.indexOf(c) >= 0) {
                open.push(opens.indexOf(c));
            } else if (closes.indexOf(c) >= 0) {
                if (open.isEmpty()) {
                    return i;
                }
                if (open.pop() != closes.indexOf(c)) {
                    return i;
                }
            }
            i++;
        }
        return open.isEmpty() ? -1 : pattern.length();
    }
}
