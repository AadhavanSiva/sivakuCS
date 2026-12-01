// Complete: you do not need to open or change this file.

void main() {
    Tools tools = request -> "found " + request;
    Model model = transcript -> {
        String last = transcript.get(transcript.size() - 1);
        if (last.startsWith("BRIEF")) {
            return "LOOKUP tide times";
        } else if (last.equals("NOTE found tide times")) {
            return "LOOKUP wind speed";
        } else if (last.equals("NOTE found wind speed")) {
            return "Checking the forecast.";
        }
        return "CONCLUDE sail at noon";
    };
    Scribe scribe = new Scribe(model, tools, 5, 4);
    String result = scribe.run("plan a sail");
    for (String line : scribe.getTranscript()) {
        IO.println(line);
    }
    IO.println("Result: " + result);
    IO.println("Dropped: " + scribe.getDropped());
}
