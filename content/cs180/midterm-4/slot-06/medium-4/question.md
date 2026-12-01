# Q6: Both ends of the line

`TwoEnded` and `Node` are given. `LinkedDeque` is a `TwoEnded` kept as a doubly linked list: `head` is the front
node, `tail` the back node, and `size` the number of nodes. Each `Node` links to the node after it (`next`) and the
node before it (`prev`); the head's `prev` and the tail's `next` are `null`, and an empty deque has a `null` head and
tail. `isEmpty`, `size`, `toArray` and `toArrayBackwards` are complete.

Write the other four methods in `LinkedDeque.java`:

- `addFirst(value)` puts a new node holding the value at the front; `addLast(value)` puts one at the back. On an empty
  deque the new node is both the head and the tail.
- `removeFirst()` takes the front node out and returns its number; `removeLast()` takes the back node out and returns
  its number. Removing the only node leaves a `null` head and tail.
- `removeFirst()` on an empty deque throws a `RuntimeException` with the message `nothing at the front`, and
  `removeLast()` one with the message `nothing at the back`. Either way, nothing changes.

After every call, `head`, `tail`, `size` and every `next` and `prev` link must be correct: reading the deque forwards
or backwards gives the same numbers. Keep the numbers only in the nodes: `LinkedDeque` may have no fields besides
`head`, `tail` and `size`.

`Main.java` is read-only. Run it to try your class.

## Sample run

Running `Main.java` prints:

```
Forwards: [1, 2, 3]
Removed first: 1
Removed last: 3
Backwards: [2]
Size: 1
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
