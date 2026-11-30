list is an ArrayList<Integer>; i is an int index; x is an int.

## ArrayList of numbers and exceptions

| Expression | What it does |
|---|---|
| `import java.util.ArrayList;` | The import a list needs |
| `new ArrayList<>()` | An empty list |
| `list.add(x)` | Adds `x` at the end of the list |
| `list.get(i)` | The number at index `i` |
| `list.remove(i)` | Removes the number at index `i` (an `int`) and returns it; the numbers after it move one place towards the front |
| `list.size()` | How many numbers the list holds |
| `list.isEmpty()` | Whether the list holds no numbers |
| `throw new RuntimeException("why");` | Stops the method with that exception |
| `try { ... } catch (RuntimeException e) { ... }` | Runs the block; if it throws a `RuntimeException`, runs the catch block instead |
| `e.getMessage()` | The exception's message |
