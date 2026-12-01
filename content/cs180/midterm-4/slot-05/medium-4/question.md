# Q5: Backspace

`Stack` and `LinkedStack` are given. `Stack` holds whole numbers (a `char` such as `'a'` can be pushed as one, and
`(char)` turns a popped number back into a `char`), has no way to look at the top number without popping it, and
`pop` on an empty stack throws a `RuntimeException`.

The keys someone pressed are recorded as a string, where `#` stands for the backspace key. Write `typed(String keys)`
in `Keystrokes.java`, using a `LinkedStack`. Read the keys from left to right: every character other than `#` is
typed, and each `#` deletes the character typed most recently that has not been deleted yet. A `#` with nothing left
to delete does nothing. Spaces and punctuation are typed and deleted like any other character.

`typed` returns the text that ends up typed, its characters in the order they were typed; if nothing is left, the
empty string. It never throws.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
cat#r -> car
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
