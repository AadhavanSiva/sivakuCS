# Q4: Change a stop

`StopList` is a bus route: a doubly linked list of stop numbers, in the order the bus visits them. `head` is the first
node, `tail` the last, and `size` the number of nodes. Each `Node` links to the node after it (`next`) and the node
before it (`prev`); the head's `prev` and the tail's `next` are `null`. A node's number can't be changed once it is
made. `isEmpty`, `getSize`, `addFirst`, `addLast`, `toArray` and `toArrayBackwards` are complete.

Write two methods in `StopList.java`:

- `set(int index, int stop)` puts `stop` at the index (0 is the head) in place of the number there, and returns the
  number that was there. Since a node's number can't change, replace that node with a new one. The index must be
  from 0 to `size - 1`; for any other index, throw an `IndexOutOfBoundsException` and leave the list unchanged. The
  size stays the same.
- `indexOf(int stop)` returns the index of the first node, counting from the head, that holds `stop`, or `-1` if no
  node does.

After `set`, `head`, `tail` and every `next` and `prev` link must be correct: reading the list forwards or backwards
gives the same numbers.

`Main.java` is read-only. Run it to try your methods.

## Sample run

Running `Main.java` prints:

```
Replaced: 31
Forwards: [12, 40, 58]
Backwards: [58, 40, 12]
Stop 58 is at: 2
Stop 31 is at: -1
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
