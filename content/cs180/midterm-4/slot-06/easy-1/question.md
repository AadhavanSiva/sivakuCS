# Q6: A pile on a list

`Pile` is given: a stack of whole numbers, where the last number pushed is the first popped.

Complete `TrayPile` in `TrayPile.java`, a `Pile` kept in the `ArrayList<Integer>` named `trays` that the class
already has. The top of the pile is the **end** of the list: the number at index `trays.size() - 1`.

- `push(value)` adds the value at the end of the list.
- `pop()` removes the number at the end of the list and returns it. Remove it by its index: the list may hold the
  same number more than once, and only the top one may go.
- `peek()` returns the number at the end of the list and leaves it there.
- `isEmpty()` returns whether the pile holds no numbers, and `size()` how many it holds.
- `pop()` and `peek()` throw a `RuntimeException` with the message `the pile is empty` when the pile holds no numbers.

Keep the numbers only in `trays`: `TrayPile` may have no fields besides `trays`.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
Top: 2
Popped: 2
Popped: 7
Size: 1
Empty: true
pop(): the pile is empty
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
