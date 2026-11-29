# Q1: Ask before acting

`Model`, `Tools` and `Approver` are given. A `Model` remembers nothing between calls: each time, it must be given the
whole transcript.

Complete `run(String job)` in `Steward.java`. Each call of `run` starts a new transcript, an `ArrayList<String>`
whose first line is `JOB` followed by a space and the job, and has its own `maxSteps` steps. Then, at most
`maxSteps` times:

1. Ask the model for its reply, giving it the whole transcript, and add the reply to the transcript.
2. If the reply starts with `DONE` followed by a space, return the rest of the reply after that space.
3. If the reply starts with `DO` followed by a space, the rest of the reply after that space, exactly as written, is
   a request. Ask the approver about it once:
   - if it approves, carry the request out with the tools and add `OK ` followed by what the tools returned;
   - if it refuses, add `REFUSED ` followed by the request. The tools must not carry out a refused request.
4. Any other reply (one that starts with neither `DONE` and a space nor `DO` and a space) stays in the transcript, and
   nothing else is added.

Every reply uses one step, whatever happens next: a refused request still uses its step. If the model has not
answered after `maxSteps` replies, return `TIMED OUT`. `getTranscript()` returns the transcript of the latest run.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
JOB plan dinner
DO book a table for two
OK done: book a table for two
DO pay the deposit
REFUSED pay the deposit
DONE table booked
Result: table booked
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
