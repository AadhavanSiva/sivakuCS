// Complete: you do not need to open or change this file.

import java.util.Arrays;

void main() {
    Train train = new Train();
    train.addLast(11);
    train.addLast(23);
    train.addLast(35);
    IO.println("Coupled: " + train.addAfter(23, 29));
    IO.println("Forwards: " + Arrays.toString(train.toArray()));
    IO.println("Backwards: " + Arrays.toString(train.toArrayBackwards()));
    IO.println("Size: " + train.getSize());
}
