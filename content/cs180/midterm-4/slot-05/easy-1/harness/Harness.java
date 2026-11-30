import sivaku.harness.Check;

/** Hidden tests for Formula.balanced: a table of formulas and answers. Each public static method is one case. */
public class Harness {

    static void answer(String formula, boolean expected) {
        boolean actual;
        try {
            actual = Formula.balanced(formula);
        } catch (RuntimeException e) {
            throw new AssertionError("balanced(\"" + formula + "\") threw " + e);
        }
        Check.equal("balanced(\"" + formula + "\")", expected, actual);
    }

    public static void sampleFromTheHandout() {
        answer("(2 * (3 + 4)) - 1", true);
        answer("(5 + 6", false);
        answer("7 * 8", true);
    }

    public static void pairedUp() {
        answer("()", true);
        answer("(a)(b)(c)", true);
        answer("x = (1 + 2) * (3 + 4)", true);
        answer("(a)(b", false);
    }

    public static void nested() {
        answer("((()))", true);
        answer("(1 + (2 * (3 - (4 / 5))))", true);
        answer("((a)(b))", true);
        answer("((a)(b)", false);
    }

    public static void closedBeforeOpened() {
        answer(")", false);
        answer(")(", false);
        answer("1 + 2) * (3", false);
        answer("(1)", true);
    }

    public static void tooManyClosers() {
        answer("())", false);
        answer("(a))", false);
        answer("(x) + y)", false);
        answer("(()))(", false);
        answer("(())", true);
    }

    public static void leftOpen() {
        answer("(", false);
        answer("((x)", false);
        answer("f(g(h(1))", false);
        answer("(()", false);
        answer("((x))", true);
    }

    public static void noBrackets() {
        answer("", true);
        answer("42", true);
        answer("a + b - c", true);
        answer("   ", true);
    }

    public static void otherBracketsIgnored() {
        answer("[1, 2]", true);
        answer("{x} + [y]", true);
        answer("([)]", true);
        answer("[(]", false);
        answer("({)", true);
        answer("]", true);
    }

    public static void sameCountsWrongOrder() {
        answer(")()(", false);
        answer("a)b(c", false);
        answer("())(()", false);
        answer("()()", true);
    }

    public static void longer() {
        StringBuilder deep = new StringBuilder();
        for (int i = 0; i < 300; i++) {
            deep.append("(x + ");
        }
        deep.append("1");
        String open = deep.toString();
        String closed = open + ")".repeat(300);
        answer(closed, true);
        answer(open + ")".repeat(299), false);
        answer(closed + ")", false);
        answer("()".repeat(500), true);
        answer("()".repeat(500) + ")(", false);
    }
}
