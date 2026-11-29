# Q6: A queue on two stacks

`WaitingLine`, `Stack` and `LinkedStack` are given. `Stack` has no way to look at the top number without popping it,
and `pop` on an empty stack throws a `RuntimeException`.

Complete `PairQueue` in `PairQueue.java`, a `WaitingLine` kept on the two stacks its constructor is given, `in` and
`out`:

- `add(value)` pushes the value onto `in`.
- `remove()` and `peek()` take the front number from `out`. If `out` is empty when they are called, they first move
  every number from `in` to `out`, one at a time (pop from `in`, push onto `out`), until `in` is empty. Numbers are
  moved only when `out` is empty.
- `remove()` pops the front number from `out` and returns it. `peek()` returns it and leaves it there (pop it and
  push it back), so both stacks end as they were after any moving.
- `isEmpty()` returns whether no numbers are waiting, on either stack.
- `remove()` and `peek()` throw a `RuntimeException` with the message `nothing is waiting` when no numbers are
  waiting.

Keep the numbers only on the two stacks: `PairQueue` may have no fields besides `in` and `out`.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
Removed: 1
Front: 2
Removed: 2
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
