// Complete: you do not need to open or change this file.

import java.util.NoSuchElementException;

void main() {
    Scorecard card = new Scorecard();
    card.add(10);
    card.add(25);
    card.add(40);
    IO.println("Removed: " + card.removeLast());
    IO.println("Removed: " + card.removeLast());
    IO.println("Left: " + card.get(0));
    IO.println("Size: " + card.getSize());
    IO.println("Capacity: " + card.getCapacity());
    card.add(30);
    IO.println("Next round: " + card.get(1));
    card.removeLast();
    card.removeLast();
    try {
        card.removeLast();
        IO.println("Empty: no exception");
    } catch (NoSuchElementException e) {
        IO.println("Empty: NoSuchElementException");
    }
}
