# Q5: Where it goes wrong

A pattern may contain three kinds of bracket pair: `(` and `)`, `[` and `]`, `<` and `>`. Every other character,
including `{` and `}`, is ignored.

`Stack` and `LinkedStack` are given. `Stack` holds whole numbers (a `char` such as `'['` can be pushed as one), has no
way to look at the top number without popping it, and `pop` on an empty stack throws a `RuntimeException`.

Write `firstProblem(String pattern)` in `Pattern.java`, using a `LinkedStack`. Read the pattern from left to right.
Every closing bracket must close the most recent opening bracket that is still open, and that bracket must be of the
same kind. The method returns where the pattern first goes wrong:

- at a closing bracket with nothing open, or of the wrong kind: that bracket's index (stop there; anything after it
  does not matter);
- if the whole pattern is read with no such problem but a bracket is still open at the end: the pattern's length;
- if there is no problem at all: `-1`. A pattern with no brackets has no problem.

It never throws.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
a(b[c]<d>)e -> -1
x(y[z)] -> 5
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
