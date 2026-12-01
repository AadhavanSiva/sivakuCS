s and t are Strings; a is an int array; x is a number.

## Arrays, numbers and exceptions

| Expression | What it does |
|---|---|
| `new int[n]` | An array of `n` zeros |
| `a.length` | How many slots the array has |
| `a[i]` | The number in slot `i` |
| `Integer.parseInt(s)` | The whole number written in `s`, such as `"-12"`; throws `NumberFormatException` if `s` is not one |
| `x / y`, `x % y` | Whole-number division (rounding toward zero) and remainder |
| `s.split(" ")` | The parts of `s` between single spaces, as a `String[]` |
| `s.charAt(i)` | The character at index `i` |
| `s.substring(b, e)` | The characters from index `b` up to, not including, `e` |
| `s.startsWith(t, i)` | Whether `t` appears in `s` starting at index `i` |
| `(int) c` | The `char` `c` as a whole number, such as `(int) 'b'`; a `char` can be passed wherever an `int` is expected |
| `s.length()` | The number of characters in `s` |
| `s.equals(t)` | Whether `s` and `t` have the same characters |
| `s.isEmpty()` | Whether `s` has no characters |
| `throw new IllegalArgumentException("why");` | Stops the method with that exception |
| `throw new IndexOutOfBoundsException("why");` | (likewise) |
| `throw new NoSuchElementException("why");` | (likewise; `import java.util.NoSuchElementException;`) |
| `throw new RuntimeException("why");` | (likewise) |
| `try { ... } catch (RuntimeException e) { ... }` | Runs the block; if it throws a `RuntimeException`, runs the catch block instead |
