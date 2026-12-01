// Complete: you do not need to open or change this file.

void main() {
    Roster roster = new Roster();
    roster.add(7);
    roster.add(23);
    roster.add(10);
    roster.add(23);
    IO.println("Removed 23: " + roster.remove(23));
    IO.println("Removed 99: " + roster.remove(99));
    String numbers = "";
    for (int i = 0; i < roster.getSize(); i++) {
        numbers += " " + roster.get(i);
    }
    IO.println("Roster:" + numbers);
    IO.println("Size: " + roster.getSize());
    IO.println("Capacity: " + roster.getCapacity());
}
