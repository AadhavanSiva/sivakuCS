# Q3: Strike an entry

`StepLog` keeps a walker's daily step counts in an array, `counts`, of which the first `size` slots are in use. Its
constructor (10 slots), `get`, `getSize`, `getCapacity` and `add` (which doubles the array when it is full) are
complete.

Write `remove(int index)` in `StepLog.java`. It removes the count at the index (0 is the first) and returns it.

- The index must be from 0 to `size - 1`. For any other index, throw an `IndexOutOfBoundsException` and leave the
  log unchanged: the same counts, size and capacity.
- Every count after the removed one moves one place towards the front, keeping its order.
- After removing, if fewer than a quarter of the array's slots are in use (`size * 4 < counts.length`) and the array
  is longer than 10, replace it with an array half as long that holds the same counts in the same order.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Removed: 9100
Counts now: 4200 2600 7300
Size: 3
Capacity: 10
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
