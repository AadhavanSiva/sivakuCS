// Complete: you do not need to open or change this file.

import java.util.Arrays;

void main() {
    Waitlist list = new Waitlist();
    list.addLast(301);
    list.addLast(318);
    list.addLast(322);
    IO.println("Removed 318: " + list.remove(318));
    IO.println("Removed 400: " + list.remove(400));
    IO.println("Forwards: " + Arrays.toString(list.toArray()));
    IO.println("Backwards: " + Arrays.toString(list.toArrayBackwards()));
    IO.println("Size: " + list.getSize());
}
