# Q2: Repair the agent's methods

An AI agent wrote the three methods in `RunStats.java`, which work on a runner's runs, each given as a whole number of
minutes. The comment above each method says what it must do. The sample run below is right, but **each method has
exactly one bug** that the sample does not show.

Repair the three methods so that each does what its comment says, for every input. The signatures are right: change
only the bodies. Every hidden test checks at least one of the bugs, so each bug you fix earns the tests that check it.

The rules, as the comments state them:

- `average(minutes)` returns the mean number of minutes, as a `double`, with its fractional part (for example 2.5);
  with no runs it returns `0.0`.
- `longestIndex(minutes)` returns the index of the longest run; if several runs tie for the longest, the **first** of
  them; with no runs, `-1`.
- `shortest(minutes)` returns the number of minutes of the shortest run; with no runs, `0`. It never throws.

`Main.java` is read-only. Run it to try your methods.

## Sample run

Running `Main.java` prints:

```
Average: 30.0
Longest: run 1
Shortest: 20
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
