# Q4: Remove at an index

`TwoWayList` is a doubly linked list of whole numbers: `head` is the first node, `tail` the last, and `size` the
number of nodes. Each `Node` links to the node after it (`next`) and the node before it (`prev`); the head's `prev`
and the tail's `next` are `null`. `isEmpty`, `getSize`, `addFirst`, `addLast`, `toArray` and `toArrayBackwards` are
complete.

Write `remove(int index)` in `TwoWayList.java`. It removes the node at the index (0 is the head) and returns its
number. The index must be from 0 to `size - 1`; for any other index, throw an `IndexOutOfBoundsException` and leave
the list unchanged.

After a removal, `head`, `tail`, `size` and every `next` and `prev` link must be correct: reading the list forwards
or backwards gives the same numbers, and an emptied list has a `null` head and tail.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Removed: 9
Forwards: [4, 2]
Backwards: [2, 4]
Size: 2
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
