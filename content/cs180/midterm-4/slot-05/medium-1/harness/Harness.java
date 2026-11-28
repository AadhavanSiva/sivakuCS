import sivaku.harness.Check;

/** Hidden tests for Postfix.evaluate: a table of expressions and their values or errors. Each public static method is one case. */
public class Harness {

    static void value(String expression, int expected) {
        Check.equal("evaluate(\"" + expression + "\")", expected, Postfix.evaluate(expression));
    }

    static void rejected(String expression) {
        Check.throwsException("evaluate(\"" + expression + "\")", IllegalArgumentException.class, () -> Postfix.evaluate(expression));
    }

    public static void sampleFromTheHandout() {
        value("3 4 + 2 *", 14);
    }

    public static void severalOperators() {
        value("5 1 2 + 4 * + 3 -", 14);
        value("6 2 * 3 +", 15);
    }

    public static void leftThenRight() {
        value("10 4 -", 6);
        value("20 5 /", 4);
        value("2 9 -", -7);
    }

    public static void negativeNumbers() {
        value("-4 6 +", 2);
        value("3 -2 *", -6);
        value("-8 -2 /", 4);
    }

    public static void wholeNumberDivision() {
        value("7 2 /", 3);
        value("-7 2 /", -3);
        value("1 3 /", 0);
    }

    public static void justANumber() {
        value("42", 42);
        value("-5", -5);
    }

    public static void tooFewNumbers() {
        rejected("4 +");
        rejected("+");
        rejected("1 2 + *");
    }

    public static void numbersLeftOver() {
        rejected("1 2");
        rejected("1 2 3 +");
    }

    public static void longerExpressions() {
        value("2 3 4 * 5 6 - + -", -9);
        value("100 25 4 * -", 0);
        value("1 2 + 3 + 4 + 5 +", 15);
    }

    public static void sameNumbersOtherOrder() {
        value("8 2 /", 4);
        value("2 8 /", 0);
        value("8 2 -", 6);
        value("2 8 -", -6);
    }
}
