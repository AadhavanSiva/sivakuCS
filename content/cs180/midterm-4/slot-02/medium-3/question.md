# Q2: Check the agent's code

Before code an AI agent wrote is merged, `MergeGuard` checks it against a contract: a list of forbidden words, given
to its constructor. The agent's code arrives as its lines, a `List<String>`.

Write `check(List<String> lines)` in `MergeGuard.java`. It returns:

- `ACCEPT` if no line, apart from comment lines, contains any of the forbidden words;
- otherwise `REJECT line N: W`, where `N` is the number of the first line (counting from 1) that is not a comment line
  and contains a forbidden word, and `W` is the first word **in the contract's order** that this line contains.

A comment line is a line whose first characters other than spaces are `//`. A line with code before `//` is not a
comment line, so a forbidden word anywhere on it counts. Comment lines still count when numbering the lines. Words are
matched exactly, upper and lower case as written. A file with no lines is accepted.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
good: ACCEPT
bad: REJECT line 3: System.exit
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
