// Complete: you do not need to open or change this file.

void main() {
    StepLog log = new StepLog();
    log.add(4200);
    log.add(9100);
    log.add(2600);
    log.add(7300);
    IO.println("Removed: " + log.remove(1));
    String counts = "";
    for (int i = 0; i < log.getSize(); i++) {
        counts += (i == 0 ? "" : " ") + log.get(i);
    }
    IO.println("Counts now: " + counts);
    IO.println("Size: " + log.getSize());
    IO.println("Capacity: " + log.getCapacity());
}
