// Complete: you do not need to open or change this file.

void main() {
    Shelf shelf = new Shelf();
    shelf.addLast(410);
    shelf.addLast(523);
    shelf.addLast(860);
    shelf.add(1, 507);
    String books = "";
    for (int i = 0; i < shelf.getSize(); i++) {
        books += " " + shelf.get(i);
    }
    IO.println("Books:" + books);
    IO.println("Size: " + shelf.getSize());
    IO.println("Capacity: " + shelf.getCapacity());
}
