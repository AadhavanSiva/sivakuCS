/** Checks the brackets in a formula. */
public class Formula {
    /**
     * Whether the round brackets in the formula are balanced, as described in the question.
     */
    public static boolean balanced(String formula) {
        int opened = 0;
        int closed = 0;
        for (int i = 0; i < formula.length(); i++) {
            if (formula.charAt(i) == '(') {
                opened++;
            } else if (formula.charAt(i) == ')') {
                closed++;
            }
        }
        return opened == closed;
    }
}
