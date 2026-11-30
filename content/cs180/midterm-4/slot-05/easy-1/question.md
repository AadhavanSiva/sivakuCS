# Q5: Round brackets

A formula may contain round brackets, `(` and `)`. Every other character, including any other kind of bracket such as
`[` or `{`, is ignored.

`Stack` and `LinkedStack` are given. `Stack` holds whole numbers (a `char` such as `'('` can be pushed as one), and
`pop` on an empty stack throws a `RuntimeException`.

Write `balanced(String formula)` in `Formula.java`, using a `LinkedStack`. Read the formula from left to right: push
something for each `(`, and pop once for each `)`. It returns `true` if every `)` closes a `(` that came before it and
is still open, and no `(` is left open at the end. Otherwise it returns `false`; it never throws. A `)` with nothing
open means `false`, even if a `(` comes later. A formula with no brackets is balanced.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
(2 * (3 + 4)) - 1 -> true
(5 + 6 -> false
7 * 8 -> true
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
