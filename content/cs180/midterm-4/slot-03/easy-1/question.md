# Q3: Scrap the last round

`Scorecard` keeps a player's points for each round of a game in an array, `scores`, of which the first `size` slots
are in use. Its constructor, `get`, `getSize`, `getCapacity` and `add` (which doubles the array when it is full) are
complete.

Write `removeLast()` in `Scorecard.java`:

- If the scorecard is empty, throw a `NoSuchElementException` (not any other kind of exception), and change nothing.
- Otherwise remove the last score (the one at index `size - 1`) and return it. The scorecard then holds one score
  fewer, and the others stay where they are.
- Keep the same array: removing never changes `getCapacity()`, however few scores are left.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Removed: 40
Removed: 25
Left: 10
Size: 1
Capacity: 10
Next round: 30
Empty: NoSuchElementException
```

After the two removals, `Main` adds a score of 30 and reads it back with `get(1)`, then empties the scorecard and
removes once more.

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
