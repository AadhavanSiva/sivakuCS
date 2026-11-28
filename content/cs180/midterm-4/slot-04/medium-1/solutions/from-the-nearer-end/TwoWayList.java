/** A doubly linked list of whole numbers. */
public class TwoWayList {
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
     * Removes the node at the index, as described in the question.
     *
     * @return the number it held
     * @throws IndexOutOfBoundsException if the index is not from 0 to size - 1
     */
    public int remove(int index) {
        if (index < 0 || index >= size) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
        Node node;
        if (index < size / 2) {
            node = head;
            for (int i = 0; i < index; i++) {
                node = node.getNext();
            }
        } else {
            node = tail;
            for (int i = size - 1; i > index; i--) {
                node = node.getPrev();
            }
        }
        Node before = node.getPrev();
        Node after = node.getNext();
        if (before == null) {
            head = after;
        } else {
            before.setNext(after);
        }
        if (after == null) {
            tail = before;
        } else {
            after.setPrev(before);
        }
        size--;
        return node.getValue();
    }
}
