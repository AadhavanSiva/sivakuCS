// Complete: you do not need to open or change this file.

void main() {
    int[] runs = {0};
    Tools tools = request -> {
        runs[0]++;
        if (runs[0] == 1) {
            throw new RuntimeException("timed out");
        }
        return "disk 100% full";
    };
    Model model = transcript -> transcript.size() == 1 ? "TRY fetch the logs" : "SOLVED the disk was full";
    Fixer fixer = new Fixer(model, tools, 6, 2);
    String result = fixer.run("site is down");
    for (String line : fixer.getTranscript()) {
        IO.println(line);
    }
    IO.println("Result: " + result);
    IO.println("Tool runs: " + runs[0]);
}
