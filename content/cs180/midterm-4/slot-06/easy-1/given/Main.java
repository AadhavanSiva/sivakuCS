// Complete: you do not need to open or change this file.

void main() {
    Pile trays = new TrayPile();
    trays.push(4);
    trays.push(7);
    trays.push(2);
    IO.println("Top: " + trays.peek());
    IO.println("Popped: " + trays.pop());
    IO.println("Popped: " + trays.pop());
    IO.println("Size: " + trays.size());
    trays.pop();
    IO.println("Empty: " + trays.isEmpty());
    try {
        trays.pop();
    } catch (RuntimeException e) {
        IO.println("pop(): " + e.getMessage());
    }
}
