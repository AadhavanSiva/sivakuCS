# Q6: A counted queue

`TicketLine`, `Stack` and `LinkedStack` are given. `Stack` has no way to look at the top number without popping it,
and `pop` on an empty stack throws a `RuntimeException`.

Complete `TicketQueue` in `TicketQueue.java`, a `TicketLine` kept on the two stacks its constructor is given, `in`
and `out`, with a field `count` that always holds how many numbers are waiting:

- `add(value)` pushes the value onto `in`.
- `remove()` and `peek()` take the front number from `out`. If `out` is empty when they are called, they first move
  every number from `in` to `out`, one at a time (pop from `in`, push onto `out`), until `in` is empty. Numbers are
  moved only when `out` is empty.
- `remove()` pops the front number from `out` and returns it. `peek()` returns it and leaves it there (pop it and
  push it back), so both stacks end as they were after any moving.
- `isEmpty()` returns whether no numbers are waiting, on either stack.
- `remove()` and `peek()` throw a `RuntimeException` with the message `no tickets waiting` when no numbers are
  waiting, and change nothing.
- `size()` returns how many numbers are waiting, **from `count` alone**: it must not push or pop. Keep `count` right
  in every method that changes how many numbers are waiting, and only there.
- `clear()` takes every number off both stacks (by popping them), so both stacks end empty and `size()` is 0.

Keep the numbers only on the two stacks: `TicketQueue` may have no fields besides `in`, `out` and `count`.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
Waiting: 3
Removed: 41
Front: 42
Waiting: 2
After clear: 0 waiting, empty true
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
