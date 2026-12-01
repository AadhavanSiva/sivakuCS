/** A doubly linked list of carriage numbers. */
public class Train {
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
     * Puts a new carriage after the first one holding the given number, as described in the question.
     *
     * @return true if it was put in, false if no carriage holds that number
     */
    public boolean addAfter(int carriage, int newCarriage) {
        Node node = head;
        while (node != null && node.getValue() != carriage) {
            node = node.getNext();
        }
        if (node == null) {
            return false;
        }
        Node added = new Node(newCarriage);
        Node before = node.getPrev();
        added.setNext(node);
        added.setPrev(before);
        node.setPrev(added);
        if (before == null) {
            head = added;
        } else {
            before.setNext(added);
        }
        size++;
        return true;
    }
}
