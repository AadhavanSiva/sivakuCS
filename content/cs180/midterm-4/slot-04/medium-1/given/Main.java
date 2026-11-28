// Complete: you do not need to open or change this file.

import java.util.Arrays;

void main() {
    TwoWayList list = new TwoWayList();
    list.addLast(4);
    list.addLast(9);
    list.addLast(2);
    IO.println("Removed: " + list.remove(1));
    IO.println("Forwards: " + Arrays.toString(list.toArray()));
    IO.println("Backwards: " + Arrays.toString(list.toArrayBackwards()));
    IO.println("Size: " + list.getSize());
}
