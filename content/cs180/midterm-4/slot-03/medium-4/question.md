# Q3: Drop a player

`Roster` keeps the shirt numbers of a team's players, in the order they joined, in an array, `numbers`, of which the
first `size` slots are in use. Its constructor (10 slots), `get`, `getSize`, `getCapacity` and `add` (which doubles
the array when it is full) are complete.

Write `remove(int number)` in `Roster.java`. It removes the **first** occurrence of the number (the one with the
smallest index) and returns `true`; any later occurrences stay. If the number is not on the roster, it changes
nothing (the same numbers, size and capacity) and returns `false`.

- Every number after the removed one moves one place towards the front, keeping its order.
- After removing, if fewer than a quarter of the array's slots are in use (`size * 4 < numbers.length`) and the array
  is longer than 10, replace it with an array half as long that holds the same numbers in the same order.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Removed 23: true
Removed 99: false
Roster: 7 10 23
Size: 3
Capacity: 10
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
