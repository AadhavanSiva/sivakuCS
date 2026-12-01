/** Works out what a run of key presses typed. */
public class Keystrokes {
    /**
     * The text the keys typed, as described in the question.
     */
    public static String typed(String keys) {
        Stack text = new LinkedStack();
        for (int i = 0; i < keys.length(); i++) {
            char c = keys.charAt(i);
            if (c == '#') {
                if (i > 0 && keys.charAt(i - 1) == '#') {
                    continue;
                }
                if (!text.isEmpty()) {
                    text.pop();
                }
            } else {
                text.push(c);
            }
        }
        String result = "";
        while (!text.isEmpty()) {
            result = (char) text.pop() + result;
        }
        return result;
    }
}
