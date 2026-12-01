/** The sender of each message, oldest first, kept in a growable array. */
public class Inbox {
    private int[] senders;
    private int size;

    /** An empty inbox with room for 10 messages. */
    public Inbox() {
        senders = new int[10];
        size = 0;
    }

    /** @return the sender of the message at index i */
    public int get(int i) {
        if (i < 0 || i >= size) {
            throw new IndexOutOfBoundsException("index " + i + ", size " + size);
        }
        return senders[i];
    }

    /** @return how many messages the inbox holds */
    public int getSize() {
        return size;
    }

    /** @return the length of the array */
    public int getCapacity() {
        return senders.length;
    }

    /** Adds a message from this sender at the end, doubling the array first if it is full. */
    public void add(int sender) {
        if (size == senders.length) {
            int[] bigger = new int[senders.length * 2];
            for (int i = 0; i < size; i++) {
                bigger[i] = senders[i];
            }
            senders = bigger;
        }
        senders[size] = sender;
        size++;
    }

    /**
     * Removes every message from the sender, as described in the question.
     *
     * @return how many messages were removed
     */
    public int removeAll(int sender) {
        int removed = 0;
        int i = 0;
        while (i < size) {
            if (senders[i] == sender) {
                for (int j = i + 1; j < size; j++) {
                    senders[j - 1] = senders[j];
                }
                size--;
                removed++;
            } else {
                i++;
            }
        }
        if (senders.length > 10 && size < senders.length / 4.0) {
            int[] half = new int[senders.length / 2];
            System.arraycopy(senders, 0, half, 0, size);
            senders = half;
        }
        return removed;
    }
}
