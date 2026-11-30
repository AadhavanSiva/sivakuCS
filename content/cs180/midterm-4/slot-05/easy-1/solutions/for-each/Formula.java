/** Checks the brackets in a formula. */
public class Formula {
    /**
     * Whether the round brackets in the formula are balanced, as described in the question.
     */
    public static boolean balanced(String formula) {
        Stack open = new LinkedStack();
        for (char c : formula.toCharArray()) {
            if (c == '(') {
                open.push(1);
            }
            if (c == ')') {
                try {
                    open.pop();
                } catch (RuntimeException e) {
                    return false;
                }
            }
        }
        return open.isEmpty();
    }
}
