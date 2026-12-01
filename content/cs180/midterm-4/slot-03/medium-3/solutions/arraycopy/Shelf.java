/** The catalogue numbers of the books on a shelf, left to right, kept in a growable array. */
public class Shelf {
    private int[] books;
    private int size;

    /** An empty shelf with room for 10 books. */
    public Shelf() {
        books = new int[10];
        size = 0;
    }

    /** @return the book at index i */
    public int get(int i) {
        if (i < 0 || i >= size) {
            throw new IndexOutOfBoundsException("index " + i + ", size " + size);
        }
        return books[i];
    }

    /** @return how many books the shelf holds */
    public int getSize() {
        return size;
    }

    /** @return the length of the array */
    public int getCapacity() {
        return books.length;
    }

    /** Adds a book at the right-hand end, doubling the array first if it is full. */
    public void addLast(int book) {
        if (size == books.length) {
            int[] bigger = new int[books.length * 2];
            for (int i = 0; i < size; i++) {
                bigger[i] = books[i];
            }
            books = bigger;
        }
        books[size] = book;
        size++;
    }

    /**
     * Puts the book at the index, as described in the question.
     *
     * @throws IndexOutOfBoundsException if the index is not from 0 to size
     */
    public void add(int index, int book) {
        if (index > size || index < 0) {
            throw new IndexOutOfBoundsException("no slot " + index);
        }
        int[] target = books;
        if (size == books.length) {
            target = new int[books.length * 2];
            System.arraycopy(books, 0, target, 0, index);
        }
        System.arraycopy(books, index, target, index + 1, size - index);
        target[index] = book;
        books = target;
        size++;
    }
}
