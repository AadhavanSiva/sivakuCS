# Q6: A stack on two queues

`NumberStack`, `NumberQueue` and `LinkedNumberQueue` are given. `NumberQueue` has no way to look at the front number
without removing it, and `remove` on an empty queue throws a `RuntimeException`.

Complete `QueueStack` in `QueueStack.java`, a `NumberStack` kept on the two queues its constructor is given, `main`
and `spare`. Between calls every number is on `main`, oldest at the front, and `spare` is empty.

- `push(value)` adds the value to `main`.
- `pop()` takes out the newest number, which is at the back of `main`: it removes numbers from the front of `main`
  one at a time, adding each to `spare`, until the one it removes is the last (`main` is then empty). That last one
  is not added to `spare`. Then it moves every number from `spare` back to `main`, one at a time, and returns the last
  one. The others end on `main` in the same order as before.
- `peek()` does the same, but then adds the last one back to `main` after the others, so `main` ends as it was, and
  returns it.
- `isEmpty()` returns whether the stack holds no numbers.
- `pop()` and `peek()` throw a `RuntimeException` with the message `the stack is empty` when the stack holds no
  numbers, and change nothing.

Keep the numbers only on the two queues: `QueueStack` may have no fields besides `main` and `spare`.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
Popped: 3
Top: 2
Popped: 2
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
