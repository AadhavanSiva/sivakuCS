/** Checks the tags in a piece of text. */
public class Markup {
    /**
     * Whether the tags in the text are well nested, as described in the question.
     */
    public static boolean wellNested(String text) {
        if (!text.contains("<")) {
            return false;
        }
        Stack open = new LinkedStack();
        int i = 0;
        while (i < text.length()) {
            if (closingAt(text, i)) {
                char kind = text.charAt(i + 2);
                if (open.isEmpty() || open.pop() != kind) {
                    return false;
                }
                i += 4;
            } else if (openingAt(text, i)) {
                open.push(text.charAt(i + 1));
                i += 3;
            } else {
                i++;
            }
        }
        return open.isEmpty();
    }

    private static boolean isKind(char c) {
        return c == 'b' || c == 'i' || c == 'u';
    }

    /** Whether one of <b>, <i>, <u> starts at index i. */
    private static boolean openingAt(String text, int i) {
        return i + 2 < text.length() && text.charAt(i) == '<' && isKind(text.charAt(i + 1)) && text.charAt(i + 2) == '>';
    }

    /** Whether one of </b>, </i>, </u> starts at index i. */
    private static boolean closingAt(String text, int i) {
        return i + 3 < text.length() && text.startsWith("</", i) && isKind(text.charAt(i + 2)) && text.charAt(i + 3) == '>';
    }
}
