# Q3: Block a sender

`Inbox` keeps the sender number of each message, oldest first, in an array, `senders`, of which the first `size`
slots are in use. Its constructor (10 slots), `get`, `getSize`, `getCapacity` and `add` (which doubles the array when
it is full) are complete.

Write `removeAll(int sender)` in `Inbox.java`. It removes every message from that sender and returns how many it
removed (0 if there were none).

- The messages that stay keep their order, and move towards the front so that they fill the first `size` slots with
  no gaps. Messages from the same sender may sit side by side.
- Then, **once**, after all the removals: if fewer than a quarter of the array's slots are in use
  (`size * 4 < senders.length`) and the array is longer than 10, replace it with an array half as long that holds the
  same senders in the same order. Do this check once per call, even if no message was removed, and halve at most
  once, even if the array is still less than a quarter full afterwards.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
Removed: 2
Senders now: 12 30 51
Size: 3
Capacity: 10
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
