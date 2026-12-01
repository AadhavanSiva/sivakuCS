# Q1: Try it again

`Model` and `Tools` are given. A `Model` remembers nothing between calls: each time, it must be given the whole
transcript. A request to the `Tools` can fail: `run` then throws a `RuntimeException`, and the same request may work
if it is tried again.

Complete `run(String problem)` in `Fixer.java`. Each call of `run` starts a new transcript, an `ArrayList<String>`
whose first line is `PROBLEM` followed by a space and the problem, and has its own `maxSteps` steps. Asking the model
uses one step, and so does each retry. While a step is left:

1. Ask the model for its reply, giving it the whole transcript, and add the reply to the transcript.
2. If the reply starts with `SOLVED` followed by a space, return the rest of the reply after that space.
3. If the reply starts with `TRY` followed by a space, the rest of the reply after that space, exactly as written, is
   a request. Carry it out with the tools. If that throws a `RuntimeException`, retry the **same** request, again and
   again, while both of these hold: fewer than `maxRetries` retries have been made for this request, and a step is
   left. Each retry uses one step.
   - As soon as a try works, add `GOT ` followed by what the tools returned.
   - If the last try failed, add `FAILED ` followed by the message of the exception that try threw.

   Either way, add just that one line for the request, however many tries it took.
4. Any other reply stays in the transcript, and nothing else is added.

If no step is left and the model has not solved the problem, return `STUCK`. `getTranscript()` returns the transcript
of the latest run.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
PROBLEM site is down
TRY fetch the logs
GOT disk 100% full
SOLVED the disk was full
Result: the disk was full
Tool runs: 2
```

The fixer has 6 steps and up to 2 retries for each request; the first try fails with `timed out` and the retry works.

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
