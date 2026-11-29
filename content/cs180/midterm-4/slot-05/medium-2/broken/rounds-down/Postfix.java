/** Evaluates expressions written in postfix. */
public class Postfix {
    /**
     * Evaluates a postfix expression, as described in the question.
     *
     * @return its value
     * @throws IllegalArgumentException if the expression is not well formed
     */
    public static int evaluate(String expression) {
        Stack stack = new LinkedStack();
        for (String token : expression.split(" ")) {
            if (token.equals("+") || token.equals("-") || token.equals("*") || token.equals("/")) {
                if (stack.isEmpty()) {
                    throw new IllegalArgumentException("too few numbers for " + token);
                }
                int right = stack.pop();
                if (stack.isEmpty()) {
                    throw new IllegalArgumentException("too few numbers for " + token);
                }
                int left = stack.pop();
                if (token.equals("+")) {
                    stack.push(left + right);
                } else if (token.equals("-")) {
                    stack.push(left - right);
                } else if (token.equals("*")) {
                    stack.push(left * right);
                } else {
                    stack.push(Math.floorDiv(left, right));
                }
            } else {
                stack.push(Integer.parseInt(token));
            }
        }
        if (stack.isEmpty()) {
            throw new IllegalArgumentException("no numbers");
        }
        int result = stack.pop();
        if (!stack.isEmpty()) {
            throw new IllegalArgumentException("numbers left over");
        }
        return result;
    }
}
