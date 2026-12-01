s and t are Strings; list is an ArrayList<String>; x is a number.

## ArrayList and Strings

| Expression | What it does |
|---|---|
| `import java.util.ArrayList;` `import java.util.List;` | The imports a list needs |
| `new ArrayList<>()` | An empty list |
| `list.add(s)` | Adds `s` at the end of the list |
| `list.get(i)` | The item at index `i` |
| `list.size()` | How many items the list holds |
| `s.startsWith(t)` | Whether `s` begins with `t` |
| `s.substring(b)` | The characters of `s` from index `b` to the end |
| `s.substring(b, e)` | The characters from index `b` up to, not including, `e` |
| `s.indexOf(t)` | The index of the first `t` in `s`, or -1 |
| `s.indexOf(t, from)` | The index of the first `t` at or after index `from`, or -1 |
| `s.contains(t)` | Whether `t` appears anywhere in `s` |
| `s.trim()` | `s` without the spaces at its start and end |
| `s.equals(t)` | Whether `s` and `t` have the same characters |
| `s.isEmpty()` | Whether `s` has no characters |
| `s.length()` | The number of characters in `s` |
| `try { ... } catch (RuntimeException e) { ... }` | Runs the block; if it throws a `RuntimeException`, runs the catch block instead of crashing |
| `e.getMessage()` | The exception's message |
