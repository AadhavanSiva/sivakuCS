// Complete: you do not need to open or change this file.

import java.util.Arrays;

void main() {
    LinkedDeque line = new LinkedDeque();
    line.addLast(2);
    line.addLast(3);
    line.addFirst(1);
    IO.println("Forwards: " + Arrays.toString(line.toArray()));
    IO.println("Removed first: " + line.removeFirst());
    IO.println("Removed last: " + line.removeLast());
    IO.println("Backwards: " + Arrays.toString(line.toArrayBackwards()));
    IO.println("Size: " + line.size());
}
