// Complete: you do not need to open or change this file.

import java.util.Arrays;

void main() {
    BeadChain chain = new BeadChain();
    chain.addLast(4);
    chain.addLast(7);
    chain.addLast(2);
    chain.addLast(7);
    chain.addLast(5);
    IO.println("Removed: " + chain.removeAll(7));
    IO.println("Forwards: " + Arrays.toString(chain.toArray()));
    IO.println("Backwards: " + Arrays.toString(chain.toArrayBackwards()));
    IO.println("Size: " + chain.getSize());
}
