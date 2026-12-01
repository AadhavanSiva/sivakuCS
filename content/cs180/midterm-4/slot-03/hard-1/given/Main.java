// Complete: you do not need to open or change this file.

void main() {
    Inbox inbox = new Inbox();
    inbox.add(12);
    inbox.add(77);
    inbox.add(30);
    inbox.add(77);
    inbox.add(51);
    IO.println("Removed: " + inbox.removeAll(77));
    String senders = "";
    for (int i = 0; i < inbox.getSize(); i++) {
        senders += " " + inbox.get(i);
    }
    IO.println("Senders now:" + senders);
    IO.println("Size: " + inbox.getSize());
    IO.println("Capacity: " + inbox.getCapacity());
}
