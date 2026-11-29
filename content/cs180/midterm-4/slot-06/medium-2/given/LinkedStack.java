// Complete: you do not need to open or change this file.

/** A stack of whole numbers kept in linked cells. */
public class LinkedStack implements Stack {
    private static class Cell {
        int value;
        Cell below;
    }

    private Cell top;

    public void push(int value) {
        Cell cell = new Cell();
        cell.value = value;
        cell.below = top;
        top = cell;
    }

    public int pop() {
        if (top == null) {
            throw new RuntimeException("the stack is empty");
        }
        int value = top.value;
        top = top.below;
        return value;
    }

    public boolean isEmpty() {
        return top == null;
    }
}
