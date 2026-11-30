/** Checks the brackets in a formula. */
public class Formula {
    /**
     * Whether the round brackets in the formula are balanced, as described in the question.
     */
    public static boolean balanced(String formula) {
        Stack open = new LinkedStack();
        for (int i = 0; i < formula.length(); i++) {
            char c = formula.charAt(i);
            if (c == '(') {
                open.push(c);
            } else if (c == ')') {
                if (open.isEmpty()) {
                    return false;
                }
                open.pop();
            }
        }
        return open.isEmpty() && formula.contains("(");
    }
}
