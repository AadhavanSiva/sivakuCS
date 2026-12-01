import sivaku.harness.Check;

/** Hidden tests for Pattern.firstProblem: a table of patterns and answers. Each public static method is one case. */
public class Harness {

    static void answer(String pattern, int expected) {
        int actual;
        try {
            actual = Pattern.firstProblem(pattern);
        } catch (RuntimeException e) {
            throw new AssertionError("firstProblem(\"" + pattern + "\") threw " + e);
        }
        Check.equal("firstProblem(\"" + pattern + "\")", expected, actual);
    }

    public static void sampleFromTheHandout() {
        answer("a(b[c]<d>)e", -1);
        answer("x(y[z)]", 5);
    }

    public static void wellFormed() {
        answer("()", -1);
        answer("<[()]>", -1);
        answer("(a)[b]<c>", -1);
        answer("[<x>(y)]z", -1);
    }

    public static void wrongKind() {
        answer("(]", 1);
        answer("ab<c)", 4);
        answer("[(x])", 3);
        answer("<<>]", 3);
    }

    public static void nothingOpen() {
        answer(")", 0);
        answer("abc>", 3);
        answer("(x))", 3);
        answer("[]]", 2);
    }

    public static void leftOpen() {
        answer("(", 1);
        answer("ab[c", 4);
        answer("<(x)", 4);
        answer("(([]", 4);
    }

    public static void noBrackets() {
        answer("", -1);
        answer("hello", -1);
        answer("1 + 2 = 3", -1);
    }

    public static void otherCharacters() {
        answer("{x}", -1);
        answer("}", -1);
        answer("({)}", -1);
        answer("{[}", 3);
        answer("a{b(c]", 5);
    }

    public static void theFirstProblem() {
        answer("a)b)", 1);
        answer("(]x)", 1);
        answer("[x>(", 2);
        answer("()(>]", 3);
        answer("<a>)(", 3);
    }

    public static void atTheEdges() {
        answer("]abc", 0);
        answer("(abc]", 4);
        answer("abc(", 4);
        answer("[", 1);
    }

    public static void longer() {
        String deep = "(".repeat(200) + "[" + "]" + ")".repeat(200);
        answer(deep, -1);
        answer("(".repeat(200) + ")".repeat(199), 399);
        answer("(".repeat(200) + ")".repeat(199) + ">", 399);
        answer("<>".repeat(300) + ")", 600);
        answer("[a]".repeat(100) + ">" + ")", 300);
    }
}
