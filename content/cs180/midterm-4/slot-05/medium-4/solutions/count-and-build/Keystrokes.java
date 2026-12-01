/** Works out what a run of key presses typed. */
public class Keystrokes {
    /**
     * The text the keys typed, as described in the question.
     */
    public static String typed(String keys) {
        Stack text = new LinkedStack();
        int count = 0;
        for (char c : keys.toCharArray()) {
            if (c != '#') {
                text.push(c);
                count++;
            } else if (count > 0) {
                text.pop();
                count--;
            }
        }
        char[] letters = new char[count];
        for (int i = count - 1; i >= 0; i--) {
            letters[i] = (char) text.pop();
        }
        return new String(letters);
    }
}
