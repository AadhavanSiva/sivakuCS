# Q1: Keep the window short

`Model` and `Tools` are given. A `Model` remembers nothing between calls: each time, it must be given the whole
transcript. A model can only read a few lines at a time, so the transcript is kept to at most `maxLines` lines (at
least 2) whenever the model is asked.

Complete `run(String task)` in `Scribe.java`. Each call of `run` starts a new transcript, an `ArrayList<String>`
whose first line is `BRIEF` followed by a space and the task, has its own `maxSteps` steps, and starts its count of
dropped lines at 0. Then, at most `maxSteps` times:

1. While the transcript has more than `maxLines` lines, remove its oldest line after the first (the line at index 1)
   and add 1 to the count of dropped lines. The first line is never removed.
2. Ask the model for its reply, giving it the transcript, and add the reply to the transcript.
3. If the reply starts with `CONCLUDE` followed by a space, return the rest of the reply after that space.
4. If the reply starts with `LOOKUP` followed by a space, the rest of the reply after that space, exactly as written,
   is a request. Carry it out with the tools, then add `NOTE ` followed by what the tools returned.
5. Any other reply stays in the transcript, and nothing else is added.

Lines are removed only in step 1, just before the model is asked, so the transcript may be longer than `maxLines`
when `run` returns. Every reply uses one step. If the model has not concluded after `maxSteps` replies, return
`UNFINISHED`. `getTranscript()` returns the transcript of the latest run, and `getDropped()` how many lines that run
removed.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
BRIEF plan a sail
LOOKUP wind speed
NOTE found wind speed
Checking the forecast.
CONCLUDE sail at noon
Result: sail at noon
Dropped: 2
```

The scribe has 5 steps and at most 4 lines.

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
