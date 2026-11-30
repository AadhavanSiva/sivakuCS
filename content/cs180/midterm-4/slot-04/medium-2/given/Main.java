// Complete: you do not need to open or change this file.

import java.util.Arrays;

void main() {
    StopList route = new StopList();
    route.addLast(12);
    route.addLast(31);
    route.addLast(58);
    IO.println("Replaced: " + route.set(1, 40));
    IO.println("Forwards: " + Arrays.toString(route.toArray()));
    IO.println("Backwards: " + Arrays.toString(route.toArrayBackwards()));
    IO.println("Stop 58 is at: " + route.indexOf(58));
    IO.println("Stop 31 is at: " + route.indexOf(31));
}
