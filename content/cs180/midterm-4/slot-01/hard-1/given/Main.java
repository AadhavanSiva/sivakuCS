// Complete: you do not need to open or change this file.

void main() {
    Tools tools = request -> "done: " + request;
    Approver approver = request -> !request.startsWith("order");
    Model model = transcript -> switch (transcript.size()) {
        case 1 -> "ACTION fill the can";
        case 3 -> "ACTION order a new hose";
        case 5 -> "ACTION water the ferns";
        case 7 -> "ACTION water the roses";
        default -> "REPORT plants watered";
    };
    Caretaker caretaker = new Caretaker(model, tools, approver, 8, 2);
    String result = caretaker.run("water the plants");
    for (String line : caretaker.getTranscript()) {
        IO.println(line);
    }
    IO.println("Result: " + result);
}
