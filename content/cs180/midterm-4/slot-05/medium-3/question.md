# Q5: Undo and redo

`Stack` and `LinkedStack` are given. `Stack` holds whole numbers, has no way to look at the top number without popping
it, and `pop` on an empty stack throws a `RuntimeException`.

Complete `Scoreboard` in `Scoreboard.java`. A scoreboard keeps a team's `score` (0 at first) and the history of the
points added, on the two stacks its constructor is given: `done` holds the points added, latest on top, and `undone`
holds the points taken back by `undo`, latest on top.

- `add(points)` adds the points to the score and pushes them onto `done`. It also forgets everything that could be
  redone: it pops every number off `undone`, so `undone` ends empty.
- `undo()` pops the latest points off `done`, takes them off the score, pushes them onto `undone`, and returns them.
- `redo()` pops the latest points off `undone`, adds them to the score again, pushes them back onto `done`, and returns
  them.
- `getScore()` returns the score.
- `undo()` throws a `RuntimeException` with the message `nothing to undo` when `done` is empty, and `redo()` one with
  the message `nothing to redo` when `undone` is empty. Either way, nothing changes.

Points may be negative (a penalty). Keep the history only on the two stacks: `Scoreboard` may have no fields besides
`done`, `undone` and `score`.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
Score: 11
Undone: 6
Undone: 2
Score: 3
Redone: 2
Score: 5
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
