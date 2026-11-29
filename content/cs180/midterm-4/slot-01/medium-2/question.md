# Q1: Use the toolbox

`Model`, `Tool` and `Toolbox` are given. A `Model` remembers nothing between calls: each time, it must be given the
whole transcript.

Complete `run(String goal)` in `Assistant.java`. Each call of `run` starts a new transcript, an `ArrayList<String>`
whose first line is `GOAL` followed by a space and the goal, and has its own `maxSteps` steps. Then, at most
`maxSteps` times:

1. Ask the model for its reply, giving it the whole transcript, and add the reply to the transcript.
2. If the reply starts with `ANSWER` followed by a space, return the rest of the reply after that space.
3. If the reply starts with `USE` followed by a space, the tool's name is the text after that space up to the next
   space (or to the end of the reply), and its input is everything after that next space, exactly as written (empty
   if there is no next space). Look the tool up in the toolbox, then add one line to the transcript:
   - `ERROR no tool named <name>` if the toolbox has no such tool;
   - `ERROR <message>` if using the tool throws a `RuntimeException`, where `<message>` is the exception's message;
   - otherwise `OUTPUT <output>`, where `<output>` is what the tool returned.
4. Any other reply (one that starts with neither `ANSWER` and a space nor `USE` and a space) stays in the transcript,
   and nothing else is added.

Every reply uses one step, whatever happens next. If the model has not answered after `maxSteps` replies, return
`OUT OF STEPS`. `getTranscript()` returns the transcript of the latest run.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
GOAL shout quiet please
USE upper quiet please
OUTPUT QUIET PLEASE
USE lower x
ERROR no tool named lower
ANSWER QUIET PLEASE
Result: QUIET PLEASE
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
