/** Statistics over a runner's runs, each a whole number of minutes. Written by an AI agent. */
public class RunStats {

    /** @return the mean number of minutes, with its fractional part; 0.0 with no runs */
    public static double average(int[] minutes) {
        if (minutes.length == 0) {
            return 0.0;
        }
        int total = 0;
        for (int m : minutes) {
            total += m;
        }
        return Math.round((double) total / minutes.length);
    }

    /** @return the index of the longest run, the first of them if several tie; -1 with no runs */
    public static int longestIndex(int[] minutes) {
        int best = -1;
        for (int i = 0; i < minutes.length; i++) {
            if (best == -1 || minutes[i] > minutes[best]) {
                best = i;
            }
        }
        return best;
    }

    /** @return the minutes of the shortest run; 0 with no runs */
    public static int shortest(int[] minutes) {
        if (minutes.length == 0) {
            return 0;
        }
        int least = minutes[0];
        for (int m : minutes) {
            if (m < least) {
                least = m;
            }
        }
        return least;
    }
}
