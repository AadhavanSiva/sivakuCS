# Q4: Leave the waitlist

`Waitlist` is a doubly linked list of ticket numbers: `head` is the first node, `tail` the last, and `size` the
number of nodes. Each `Node` links to the node after it (`next`) and the node before it (`prev`); the head's `prev`
and the tail's `next` are `null`. `isEmpty`, `getSize`, `addFirst`, `addLast`, `toArray` and `toArrayBackwards` are
complete.

Write `remove(int ticket)` in `Waitlist.java`. It removes the **first** node, counting from the head, that holds the
ticket, and returns `true`; any later nodes with the same ticket stay. If no node holds it, the list is unchanged and
it returns `false`.

After a call, `head`, `tail`, `size` and every `next` and `prev` link must be correct: reading the list forwards or
backwards gives the same tickets, and an emptied list has a `null` head and tail.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Removed 318: true
Removed 400: false
Forwards: [301, 322]
Backwards: [322, 301]
Size: 2
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
