# Q3: Squeeze one in

`Shelf` keeps the catalogue number of each book on a shelf, left to right, in an array, `books`, of which the first
`size` slots are in use. Its constructor (10 slots), `get`, `getSize`, `getCapacity` and `addLast` (which doubles the
array when it is full) are complete.

Write `add(int index, int book)` in `Shelf.java`. It puts the book at the index, so that `get(index)` returns it
afterwards, and every book that was at that index or after it moves one place to the right, keeping its order.

- The index must be from 0 to `size`, both included: `add(size, book)` puts the book at the end. For any other index,
  throw an `IndexOutOfBoundsException` and leave the shelf unchanged: the same books, size and capacity.
- If the array is full (`size == books.length`) and the index is valid, first replace the array with one twice as
  long that holds the same books in the same order, then add the book.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Books: 410 507 523 860
Size: 4
Capacity: 10
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
