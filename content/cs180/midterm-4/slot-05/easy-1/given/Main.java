// Complete: you do not need to open or change this file.

void main() {
    String[] formulas = {"(2 * (3 + 4)) - 1", "(5 + 6", "7 * 8"};
    for (String formula : formulas) {
        IO.println(formula + " -> " + Formula.balanced(formula));
    }
}
