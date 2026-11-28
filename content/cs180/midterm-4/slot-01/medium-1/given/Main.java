// Complete: you do not need to open or change this file.

void main() {
    Toolbox toolbox = name -> name.equals("upper") ? input -> input.toUpperCase() : null;
    Model model = transcript -> switch (transcript.size()) {
        case 1 -> "USE upper quiet please";
        case 3 -> "USE lower x";
        default -> "ANSWER QUIET PLEASE";
    };
    Assistant assistant = new Assistant(model, toolbox, 5);
    String result = assistant.run("shout quiet please");
    for (String line : assistant.getTranscript()) {
        IO.println(line);
    }
    IO.println("Result: " + result);
}
