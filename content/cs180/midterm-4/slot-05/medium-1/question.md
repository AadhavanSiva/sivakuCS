# Q5: Evaluate postfix

In postfix, each operator comes after the two numbers it works on: `3 4 +` is 7, and `3 4 + 2 *` is (3 + 4) × 2 = 14.

`Stack` and `LinkedStack` are given. `Stack` has no way to look at the top number without popping it, and `pop` on an
empty stack throws a `RuntimeException`.

Write `evaluate(String expression)` in `Postfix.java`, using a `LinkedStack`. The expression's parts are separated by
single spaces. Each part is a whole number, which may be negative (`-4`), or one of the operators `+`, `-`, `*` and
`/`. Read the parts from left to right:

- a number is pushed;
- an operator pops the right-hand number, then the left-hand number, and pushes the result of
  `left operator right`. `/` is Java's whole-number division.

At the end, return the one number on the stack. Throw an `IllegalArgumentException` if an operator finds fewer than
two numbers on the stack, or if at the end the stack does not hold exactly one number. No expression divides by
zero, and every part is a number or an operator.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
3 4 + 2 * = 14
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
