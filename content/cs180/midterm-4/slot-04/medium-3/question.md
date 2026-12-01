# Q4: Couple a carriage

`Train` is a doubly linked list of carriage numbers: `head` is the first node, `tail` the last, and `size` the number
of nodes. Each `Node` links to the node after it (`next`) and the node before it (`prev`); the head's `prev` and the
tail's `next` are `null`. `isEmpty`, `getSize`, `addFirst`, `addLast`, `toArray` and `toArrayBackwards` are complete.

Write `addAfter(int carriage, int newCarriage)` in `Train.java`. It finds the **first** node, counting from the head,
that holds `carriage`, puts a new node holding `newCarriage` straight after it, and returns `true`. If no node holds
`carriage`, it changes nothing and returns `false`.

After a call, `head`, `tail`, `size` and every `next` and `prev` link must be correct: reading the train forwards or
backwards gives the same carriages. A new node put after the tail becomes the new tail.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Coupled: true
Forwards: [11, 23, 29, 35]
Backwards: [35, 29, 23, 11]
Size: 4
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
