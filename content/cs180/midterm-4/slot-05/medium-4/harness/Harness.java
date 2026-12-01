import sivaku.harness.Check;

/** Hidden tests for Keystrokes.typed: a table of key presses and the text they type. Each public static method is one case. */
public class Harness {

    static void answer(String keys, String expected) {
        String actual;
        try {
            actual = Keystrokes.typed(keys);
        } catch (RuntimeException e) {
            throw new AssertionError("typed(\"" + keys + "\") threw " + e);
        }
        Check.equal("typed(\"" + keys + "\")", expected, actual);
    }

    public static void sampleFromTheHandout() {
        answer("cat#r", "car");
    }

    public static void noBackspaces() {
        answer("hello", "hello");
        answer("a", "a");
        answer("stack", "stack");
    }

    public static void oneBackspace() {
        answer("dogs#", "dog");
        answer("ab#c", "ac");
        answer("x#y", "y");
    }

    public static void backspaceAtTheStart() {
        answer("#hi", "hi");
        answer("#a#b", "b");
        answer("#", "");
    }

    public static void severalInARow() {
        answer("abcd##", "ab");
        answer("hello###p", "hep");
        answer("ab##cd", "cd");
    }

    public static void moreBackspacesThanLetters() {
        answer("ab####cd", "cd");
        answer("###xyz", "xyz");
        answer("a###b#c", "c");
    }

    public static void endsUpEmpty() {
        answer("abc###", "");
        answer("a#b#c#", "");
        answer("##", "");
        answer("abc###d", "d");
    }

    public static void spacesAndPunctuation() {
        answer("hi  #there", "hi there");
        answer("ok!#?", "ok?");
        answer("a, b#c", "a, c");
    }

    public static void orderKept() {
        answer("stop#ck", "stock");
        answer("reverse#", "revers");
        answer("abcdef#g", "abcdeg");
    }

    public static void longer() {
        answer("", "");
        StringBuilder keys = new StringBuilder();
        StringBuilder text = new StringBuilder();
        for (int i = 0; i < 300; i++) {
            char c = (char) ('a' + i % 26);
            keys.append(c);
            if (i % 3 == 2) {
                keys.append('#');
            } else {
                text.append(c);
            }
        }
        answer(keys.toString(), text.toString());
        answer("#".repeat(50) + keys + "#".repeat(1000), "");
    }
}
