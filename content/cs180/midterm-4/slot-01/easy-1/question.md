# Q1: Look it up

`Model` and `Tools` are given. A `Model` remembers nothing between calls: each time, it must be given the whole
transcript.

Complete `run(String topic)` in `Researcher.java`. Each call of `run` starts a new transcript, an `ArrayList<String>`
whose first line is `TOPIC` followed by a space and the topic, and has its own `maxSteps` steps. Then, at most
`maxSteps` times:

1. Ask the model for its reply, giving it the whole transcript, and add the reply to the transcript.
2. If the reply starts with `FINISH` followed by a space, return the rest of the reply after that space.
3. If the reply starts with `FETCH` followed by a space, the rest of the reply after that space, exactly as written,
   is a request. Carry it out with the tools, then add `FOUND ` followed by what the tools returned. The reply comes
   first in the transcript, then its `FOUND` line.
4. Any other reply (one that starts with neither `FINISH` and a space nor `FETCH` and a space) stays in the
   transcript, and nothing else is added.

Every reply uses one step, whatever it says. If the model has not finished after `maxSteps` replies, return
`GAVE UP`. `getTranscript()` returns the transcript of the latest run.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` runs two researchers and prints:

```
TOPIC tides
FETCH moon phases
FOUND notes on moon phases
Reading the notes.
FINISH tides follow the moon
Result: tides follow the moon
TOPIC comets
FETCH more about comets
FOUND notes on more about comets
FETCH more about comets
FOUND notes on more about comets
Result: GAVE UP
```

The second researcher has 2 steps, and its model never finishes.

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
