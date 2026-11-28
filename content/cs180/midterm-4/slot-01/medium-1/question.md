# Q1: Use the toolbox

`Model`, `Tool` and `Toolbox` are given. A `Model` remembers nothing between calls: each time, it must be given the
whole transcript.

Complete `run(String goal)` in `Assistant.java`. Each call of `run` starts a new transcript, an `ArrayList<String>`
whose first line is `GOAL ` followed by the goal. Then, at most `maxSteps` times:

1. Ask the model for its reply, giving it the transcript, and add the reply to the transcript.
2. If the reply starts with `ANSWER `, return the text after `ANSWER `.
3. If the reply starts with `USE `, the word after `USE ` names a tool and the text after the next single space
   is its input (the input is empty if there is no space). Find the tool in the toolbox, then add one line:
   - `ERROR no tool named <name>` if the toolbox has no such tool;
   - `ERROR <message>` if using the tool throws a `RuntimeException`, where `<message>` is the exception's message;
   - otherwise `OUTPUT <output>`, where `<output>` is what the tool returned.
4. Any other reply adds nothing more.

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
