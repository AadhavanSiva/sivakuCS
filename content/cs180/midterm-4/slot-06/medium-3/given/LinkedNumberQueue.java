// Complete: you do not need to open or change this file.

/** A queue of whole numbers kept in linked cells. */
public class LinkedNumberQueue implements NumberQueue {
    private static class Cell {
        int value;
        Cell next;
    }

    private Cell front;
    private Cell back;

    public void add(int value) {
        Cell cell = new Cell();
        cell.value = value;
        if (back == null) {
            front = cell;
        } else {
            back.next = cell;
        }
        back = cell;
    }

    public int remove() {
        if (front == null) {
            throw new RuntimeException("the queue is empty");
        }
        int value = front.value;
        front = front.next;
        if (front == null) {
            back = null;
        }
        return value;
    }

    public boolean isEmpty() {
        return front == null;
    }
}
