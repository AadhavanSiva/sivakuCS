// Complete: you do not need to open or change this file.

void main() {
    Tools tools = request -> "done: " + request;
    Approver approver = request -> !request.startsWith("pay");
    Model model = transcript -> switch (transcript.size()) {
        case 1 -> "DO book a table for two";
        case 3 -> "DO pay the deposit";
        default -> "DONE table booked";
    };
    Steward steward = new Steward(model, tools, approver, 5);
    String result = steward.run("plan dinner");
    for (String line : steward.getTranscript()) {
        IO.println(line);
    }
    IO.println("Result: " + result);
}
