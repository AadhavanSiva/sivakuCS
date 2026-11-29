import sivaku.harness.Check;

/** Hidden tests for Markup.wellNested: a table of texts and answers. Each public static method is one case. */
public class Harness {

    static void answer(String text, boolean expected) {
        boolean actual;
        try {
            actual = Markup.wellNested(text);
        } catch (RuntimeException e) {
            throw new AssertionError("wellNested(\"" + text + "\") threw " + e);
        }
        Check.equal("wellNested(\"" + text + "\")", expected, actual);
    }

    public static void sampleFromTheHandout() {
        answer("<b>bold and <i>both</i></b>", true);
    }

    public static void nested() {
        answer("<u>x</u>", true);
        answer("<b><i><u>deep</u></i></b>", true);
        answer("<b>a</b> <i>b</i>", true);
        answer("<i><b>x</i></b>", false);
    }

    public static void wrongKind() {
        answer("<b><i>text</b></i>", false);
        answer("<b>x</i>", false);
        answer("<b>x</b>", true);
    }

    public static void closedButNotOpen() {
        answer("</b>", false);
        answer("<i>x</i></i>", false);
        answer("tail</u>", false);
        answer("<i>x</i>", true);
    }

    public static void leftOpen() {
        answer("<b>", false);
        answer("<b><i>x</i>", false);
        answer("<b>x</b><i></i>", true);
    }

    public static void noTags() {
        answer("", true);
        answer("plain text", true);
        answer("no tags here, then </i>", false);
    }

    public static void otherAngles() {
        answer("3 < 4 and 5 > 2", true);
        answer("<p>para</p>", true);
        answer("<b>x < y</b>", true);
        answer("<<b>>x</b>", true);
        answer("<b x</b>", false);
        answer("<p><b>x</p></b>", true);
        answer("<b>x</b><p>", true);
    }

    public static void upperCaseIsText() {
        answer("<B>x</B>", true);
        answer("<b>x</B>", false);
        answer("<I>x</i>", false);
    }

    public static void sameKindAgain() {
        answer("<b></b><b></b><b><b></b></b>", true);
        answer("<i><i></i>", false);
    }

    public static void longer() {
        answer("<u>Notes: <b>due <i>Friday</i></b> and <i>soon</i></u>!", true);
        answer("<u>Notes: <b>due <i>Friday</b></i> and <i>soon</i></u>!", false);
        answer("<i>a</i><b>b</b><u>c</u></b>", false);
    }
}
