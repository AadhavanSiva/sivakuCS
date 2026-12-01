/** A doubly linked list of bead colours. */
public class BeadChain {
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
     * Removes every node holding the colour, as described in the question.
     *
     * @return how many nodes were removed
     */
    public int removeAll(int colour) {
        int removed = 0;
        int index = 0;
        while (index < size) {
            if (valueAt(index) == colour) {
                unlink(index);
                removed++;
            } else {
                index++;
            }
        }
        return removed;
    }

    private int valueAt(int index) {
        Node n = head;
        for (int i = 0; i < index; i++) {
            n = n.getNext();
        }
        return n.getValue();
    }

    /** Removes the node at a valid index. */
    private void unlink(int index) {
        if (size == 1) {
            head = null;
            tail = null;
        } else if (index == 0) {
            head = head.getNext();
            head.setPrev(null);
        } else if (index == size - 1) {
            tail = tail.getPrev();
            tail.setNext(null);
        } else {
            Node n = head;
            for (int i = 0; i < index; i++) {
                n = n.getNext();
            }
            n.getPrev().setNext(n.getNext());
            n.getNext().setPrev(n.getPrev());
        }
        size--;
    }
}
