# Q3: Take from the front

`NumberList` keeps whole numbers in an array, `data`, of which the first `size` slots are in use. Its constructor,
`get`, `getSize`, `getCapacity` and `add` (which doubles the array when it is full) are complete.

Write `removeFirst()` in `NumberList.java`:

- If the list is empty, throw a `NoSuchElementException`.
- Otherwise remove the number at index 0 and return it. Every other number moves one place towards the front,
  keeping its order.
- After removing, if fewer than a quarter of the array's slots are in use (`size * 4 < data.length`) and the array is
  longer than 10, replace it with an array half as long that holds the same numbers in the same order.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Removed: 3
First now: 5
Size: 2
Capacity: 10
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
