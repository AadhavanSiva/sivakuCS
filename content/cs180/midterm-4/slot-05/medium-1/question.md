# Q5: Closing tags

A text can be marked up with three kinds of tag. The opening tags are `<b>`, `<i>` and `<u>`; the matching closing
tags are `</b>`, `</i>` and `</u>`. Tags are lower case: `<B>` is not a tag. Every other character in the text,
including a `<` or `>` that is not part of one of these six tags, is ignored.

`Stack` and `LinkedStack` are given. `Stack` holds whole numbers (a `char` such as `'b'` can be pushed as one), has
no way to look at the top number without popping it, and `pop` on an empty stack throws a `RuntimeException`.

Write `wellNested(String text)` in `Markup.java`, using a `LinkedStack`. Read the text from left to right. It returns
`true` if every closing tag closes the most recent opening tag that is still open, and that tag is of the same kind,
and no tag is left open at the end. Otherwise it returns `false`; it never throws. A text with no tags is well nested.

`Main.java` is read-only. Run it to try your method.

## Sample run

Running `Main.java` prints:

```
<b>bold and <i>both</i></b> -> true
```

The sample run is the visible test, worth 0 points. The hidden tests carry all the points.
