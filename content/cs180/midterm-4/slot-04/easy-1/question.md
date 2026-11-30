# Q4: Queue up a song

`Playlist` is a singly linked list of song numbers: `head` is the first node and `size` the number of nodes. Each
`Node` links to the node after it (`next`); the last node's `next` is `null`, and an empty list has a `null` head.
There is no link to the last node: to reach it, start at `head` and follow `next`. `isEmpty`, `getSize`, `addFirst`
and `toArray` are complete.

Write two methods in `Playlist.java`:

- `get(int index)` returns the song number at the index (0 is the head). The index must be from 0 to `size - 1`; for
  any other index, including `size` itself, throw an `IndexOutOfBoundsException` (not any other kind of exception).
- `addLast(int song)` adds a new node with that number after the last node, so it becomes the last song. On an empty
  list, the new node becomes the head. Either way, `size` goes up by 1.

`Main.java` is read-only. Run it to try your methods.

## Sample run

Running `Main.java` prints:

```
Songs: [5, 31, 8, 17]
get(0): 5
get(3): 17
Size: 4
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
