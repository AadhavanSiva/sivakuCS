// Complete: you do not need to open or change this file.

void main() {
    Tools tools = request -> "notes on " + request;
    Model reader = transcript -> switch (transcript.size()) {
        case 1 -> "FETCH moon phases";
        case 3 -> "Reading the notes.";
        default -> "FINISH tides follow the moon";
    };
    Researcher first = new Researcher(reader, tools, 4);
    show(first, first.run("tides"));

    Model curious = transcript -> "FETCH more about comets";
    Researcher second = new Researcher(curious, tools, 2);
    show(second, second.run("comets"));
}

void show(Researcher researcher, String result) {
    for (String line : researcher.getTranscript()) {
        IO.println(line);
    }
    IO.println("Result: " + result);
}
