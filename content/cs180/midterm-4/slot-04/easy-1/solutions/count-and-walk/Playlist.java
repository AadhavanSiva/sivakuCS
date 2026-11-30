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
        int i = 0;
        for (Node n = head; n != null; n = n.getNext()) {
            if (i == index) {
                return n.getValue();
            }
            i++;
        }
        throw new IndexOutOfBoundsException("no song at " + index);
    }

    /** Adds a song after the last one, as described in the question. */
    public void addLast(int song) {
        if (isEmpty()) {
            head = new Node(song);
        } else {
            Node n = head;
            for (int i = 1; i < size; i++) {
                n = n.getNext();
            }
            n.setNext(new Node(song));
        }
        size = size + 1;
    }
}
