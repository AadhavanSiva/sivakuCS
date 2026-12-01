/** A TwoEnded kept as a doubly linked list: head is the front, tail the back. */
public class LinkedDeque implements TwoEnded {
    private Node head;
    private Node tail;
    private int size;

    public boolean isEmpty() {
        return size == 0;
    }

    public int size() {
        return size;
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

    public void addFirst(int value) {
        Node node = new Node(value);
        if (size == 0) {
            head = node;
            tail = node;
        } else {
            head.setPrev(node);
            node.setNext(head);
            head = node;
        }
        size = size + 1;
    }

    public void addLast(int value) {
        Node node = new Node(value);
        if (size == 0) {
            head = node;
            tail = node;
        } else {
            tail.setNext(node);
            node.setPrev(tail);
            tail = node;
        }
        size = size + 1;
    }

    public int removeFirst() {
        if (size == 0) {
            throw new RuntimeException("nothing at the front");
        }
        Node old = head;
        if (size == 1) {
            head = null;
            tail = null;
        } else {
            head = old.getNext();
            head.setPrev(null);
        }
        size = size - 1;
        return old.getValue();
    }

    public int removeLast() {
        if (size == 0) {
            throw new RuntimeException("nothing at the back");
        }
        Node old = tail;
        if (size == 1) {
            head = null;
            tail = null;
        } else {
            tail = old.getPrev();
            tail.setNext(null);
        }
        size = size - 1;
        return old.getValue();
    }
}
