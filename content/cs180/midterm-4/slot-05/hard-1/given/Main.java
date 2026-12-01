// Complete: you do not need to open or change this file.

void main() {
    String[] patterns = {"a(b[c]<d>)e", "x(y[z)]"};
    for (String pattern : patterns) {
        IO.println(pattern + " -> " + Pattern.firstProblem(pattern));
    }
}
