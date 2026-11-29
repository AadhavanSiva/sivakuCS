// Complete: you do not need to open or change this file.

void main() {
    WaitingLine line = new PairQueue(new LinkedStack(), new LinkedStack());
    line.add(1);
    line.add(2);
    line.add(3);
    IO.println("Removed: " + line.remove());
    IO.println("Front: " + line.peek());
    IO.println("Removed: " + line.remove());
}
