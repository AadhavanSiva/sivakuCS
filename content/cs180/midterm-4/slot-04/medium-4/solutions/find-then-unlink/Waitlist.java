/** A doubly linked list of ticket numbers. */
public class Waitlist {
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
     * Removes the first node holding the ticket, as described in the question.
     *
     * @return true if a node held it
     */
    public boolean remove(int ticket) {
        for (Node n = head; n != null; n = n.getNext()) {
            if (n.getValue() == ticket) {
                unlink(n);
                return true;
            }
        }
        return false;
    }

    private void unlink(Node n) {
        if (size == 1) {
            head = null;
            tail = null;
        } else if (n == head) {
            head = n.getNext();
            head.setPrev(null);
        } else if (n == tail) {
            tail = n.getPrev();
            tail.setNext(null);
        } else {
            n.getPrev().setNext(n.getNext());
            n.getNext().setPrev(n.getPrev());
        }
        size = size - 1;
    }
}
