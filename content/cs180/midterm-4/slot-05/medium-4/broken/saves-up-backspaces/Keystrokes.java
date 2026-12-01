/** Works out what a run of key presses typed. */
public class Keystrokes {
    /**
     * The text the keys typed, as described in the question.
     */
    public static String typed(String keys) {
        Stack text = new LinkedStack();
        int owed = 0;
        for (int i = 0; i < keys.length(); i++) {
            char c = keys.charAt(i);
            if (c == '#') {
                if (!text.isEmpty()) {
                    text.pop();
                } else {
                    owed++;
                }
            } else if (owed > 0) {
                owed--;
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
