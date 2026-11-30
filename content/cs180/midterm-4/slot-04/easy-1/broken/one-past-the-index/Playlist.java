/** A singly linked list of song numbers. */
public class Playlist {
    private Node head;
    private int size;

    /** @return true if the list has no songs */
    public boolean isEmpty() {
        return head == null;
    }

    /** @return how many songs the list holds */
    public int getSize() {
        return size;
    }

    /** Adds a song before the first one. */
    public void addFirst(int song) {
        Node node = new Node(song);
        node.setNext(head);
        head = node;
        size++;
    }

    /** @return the songs, from the head to the last */
    public int[] toArray() {
        int[] songs = new int[size];
        int i = 0;
        for (Node n = head; n != null; n = n.getNext()) {
            songs[i] = n.getValue();
            i++;
        }
        return songs;
    }

    /**
     * @return the song at the index, as described in the question
     * @throws IndexOutOfBoundsException if the index is not from 0 to size - 1
     */
    public int get(int index) {
        if (index < 0 || index >= size) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
        Node current = head;
        for (int i = 0; i <= index && current.getNext() != null; i++) {
            current = current.getNext();
        }
        return current.getValue();
    }

    /** Adds a song after the last one, as described in the question. */
    public void addLast(int song) {
        Node node = new Node(song);
        if (head == null) {
            head = node;
        } else {
            Node last = head;
            while (last.getNext() != null) {
                last = last.getNext();
            }
            last.setNext(node);
        }
        size++;
    }
}
