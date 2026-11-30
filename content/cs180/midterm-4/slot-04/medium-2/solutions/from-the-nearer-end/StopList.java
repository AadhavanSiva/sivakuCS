/** A bus route: a doubly linked list of stop numbers. */
public class StopList {
    private Node head;
    private Node tail;
    private int size;

    public boolean isEmpty() {
        return size == 0;
    }

    public int getSize() {
        return size;
    }

    public void addFirst(int value) {
        Node node = new Node(value);
        if (head == null) {
            head = node;
            tail = node;
        } else {
            node.setNext(head);
            head.setPrev(node);
            head = node;
        }
        size++;
    }

    public void addLast(int value) {
        Node node = new Node(value);
        if (tail == null) {
            head = node;
            tail = node;
        } else {
            tail.setNext(node);
            node.setPrev(tail);
            tail = node;
        }
        size++;
    }

    /** @return the numbers from head to tail, following the next links */
    public int[] toArray() {
        int count = 0;
        for (Node n = head; n != null; n = n.getNext()) {
            count++;
        }
        int[] values = new int[count];
        int i = 0;
        for (Node n = head; n != null; n = n.getNext()) {
            values[i] = n.getValue();
            i++;
        }
        return values;
    }

    /** @return the numbers from tail to head, following the prev links */
    public int[] toArrayBackwards() {
        int count = 0;
        for (Node n = tail; n != null; n = n.getPrev()) {
            count++;
        }
        int[] values = new int[count];
        int i = 0;
        for (Node n = tail; n != null; n = n.getPrev()) {
            values[i] = n.getValue();
            i++;
        }
        return values;
    }

    /**
     * Puts a stop at the index in place of the one there, as described in the question.
     *
     * @return the stop number that was at the index
     * @throws IndexOutOfBoundsException if the index is not from 0 to size - 1
     */
    public int set(int index, int stop) {
        if (index < 0 || index >= size) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
        Node old;
        if (index < size / 2) {
            old = head;
            for (int i = 0; i < index; i++) {
                old = old.getNext();
            }
        } else {
            old = tail;
            for (int i = size - 1; i > index; i--) {
                old = old.getPrev();
            }
        }
        Node node = new Node(stop);
        Node before = old.getPrev();
        Node after = old.getNext();
        node.setPrev(before);
        node.setNext(after);
        if (before == null) {
            head = node;
        } else {
            before.setNext(node);
        }
        if (after == null) {
            tail = node;
        } else {
            after.setPrev(node);
        }
        return old.getValue();
    }

    /** @return the index of the first node holding stop, from the head, or -1 if none does */
    public int indexOf(int stop) {
        Node n = head;
        int index = 0;
        while (n != null && n.getValue() != stop) {
            n = n.getNext();
            index++;
        }
        return n == null ? -1 : index;
    }
}
