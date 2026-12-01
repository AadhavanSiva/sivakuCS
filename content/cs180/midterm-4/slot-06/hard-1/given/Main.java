// Complete: you do not need to open or change this file.

void main() {
    TicketLine line = new TicketQueue(new LinkedStack(), new LinkedStack());
    line.add(41);
    line.add(42);
    line.add(43);
    IO.println("Waiting: " + line.size());
    IO.println("Removed: " + line.remove());
    IO.println("Front: " + line.peek());
    IO.println("Waiting: " + line.size());
    line.clear();
    IO.println("After clear: " + line.size() + " waiting, empty " + line.isEmpty());
}
