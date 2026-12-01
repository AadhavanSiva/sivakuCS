# Q4: Pull every bead of a colour

`BeadChain` is a doubly linked list of bead colours, each a whole number: `head` is the first node, `tail` the last,
and `size` the number of nodes. Each `Node` links to the node after it (`next`) and the node before it (`prev`); the
head's `prev` and the tail's `next` are `null`. `isEmpty`, `getSize`, `addFirst`, `addLast`, `toArray` and
`toArrayBackwards` are complete.

Write `removeAll(int colour)` in `BeadChain.java`. It removes **every** node holding that colour, wherever it is (the
head, the tail, the middle, several side by side, or all of them), and returns how many it removed (0 if none). The
other nodes stay in their order.

After the call, `head`, `tail`, `size` and every `next` and `prev` link must be correct: reading the chain forwards
or backwards gives the same colours, and an emptied chain has a `null` head and tail.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Removed: 2
Forwards: [4, 2, 5]
Backwards: [5, 2, 4]
Size: 3
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
