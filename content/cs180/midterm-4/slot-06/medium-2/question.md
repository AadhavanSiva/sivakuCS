# Q6: Keep the smallest

`MinStack`, `Stack` and `LinkedStack` are given. `Stack` has no way to look at the top number without popping it,
and `pop` on an empty stack throws a `RuntimeException`.

Complete `LowStack` in `LowStack.java`, a `MinStack` kept on the two stacks its constructor is given: `values` holds
every number pushed, and `lows` holds the smallest numbers so far.

- `push(value)` pushes the value on `values`. If `lows` is empty, or the value is at most the number on top of
  `lows`, it pushes the value on `lows` too.
- `pop()` pops the top number of `values` and returns it. If that number equals the number on top of `lows`, it pops
  `lows` too.
- `min()` returns the number on top of `lows`, leaving both stacks as they were. (To read a top number, pop it and
  push it back.)
- `isEmpty()` returns whether the stack holds no numbers.
- `pop()` and `min()` on an empty `LowStack` throw a `RuntimeException` with the message `the stack is empty`.

Keep the numbers only on the two stacks: `LowStack` may have no fields besides `values` and `lows`.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
Smallest: 3
Popped: 8
Popped: 3
Smallest: 5
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
