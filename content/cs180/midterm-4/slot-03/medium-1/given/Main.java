// Complete: you do not need to open or change this file.

void main() {
    NumberList list = new NumberList();
    list.add(3);
    list.add(5);
    list.add(8);
    IO.println("Removed: " + list.removeFirst());
    IO.println("First now: " + list.get(0));
    IO.println("Size: " + list.getSize());
    IO.println("Capacity: " + list.getCapacity());
}
