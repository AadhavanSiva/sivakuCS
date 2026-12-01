# Q1: Spend within a budget

`Model`, `Tools` and `Approver` are given. A `Model` remembers nothing between calls: each time, it must be given the
whole transcript.

Complete `run(String errand)` in `Caretaker.java`. Each call of `run` starts a new transcript, an `ArrayList<String>`
whose first line is `ERRAND` followed by a space and the errand, and has its own `maxSteps` steps and its own budget
of `maxActions` actions: the tools may carry out at most `maxActions` actions in one run. Then, at most `maxSteps`
times:

1. Ask the model for its reply, giving it the whole transcript, and add the reply to the transcript.
2. If the reply starts with `REPORT` followed by a space, return the rest of the reply after that space.
3. If the reply starts with `ACTION` followed by a space, the rest of the reply after that space, exactly as written,
   is a request. Ask the approver about it once:
   - if it refuses, add `VETOED ` followed by the request. The tools must not carry out a refused request, and it
     uses none of the budget;
   - if it approves and the tools have already carried out `maxActions` actions in this run, return `OVER BUDGET` at
     once: the tools do not carry it out, and nothing more is added to the transcript;
   - otherwise carry the request out with the tools and add `OUTCOME ` followed by what the tools returned.
4. Any other reply stays in the transcript, and nothing else is added.

Every reply uses one step, whatever happens next. If the model has not reported after `maxSteps` replies, return
`NO REPORT`. `getTranscript()` returns the transcript of the latest run.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
ERRAND water the plants
ACTION fill the can
OUTCOME done: fill the can
ACTION order a new hose
VETOED order a new hose
ACTION water the ferns
OUTCOME done: water the ferns
ACTION water the roses
Result: OVER BUDGET
```

The caretaker has 8 steps and a budget of 2 actions; its approver refuses any request that starts with `order`.

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
