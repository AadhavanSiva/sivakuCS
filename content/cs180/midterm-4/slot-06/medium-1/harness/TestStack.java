import java.util.List;
import sivaku.harness.RecordingStack;

/** The question's Stack over an instrumented stack that logs every push and pop. */
public class TestStack implements Stack {
    final RecordingStack recording;

    TestStack(String name, List<String> log) {
        recording = new RecordingStack(name, log);
    }

    public void push(int value) {
        recording.push(value);
    }

    public int pop() {
        return recording.pop();
    }

    public boolean isEmpty() {
        return recording.isEmpty();
    }
}
