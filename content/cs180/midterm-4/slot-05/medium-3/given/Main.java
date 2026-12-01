// Complete: you do not need to open or change this file.

void main() {
    Scoreboard board = new Scoreboard(new LinkedStack(), new LinkedStack());
    board.add(3);
    board.add(2);
    board.add(6);
    IO.println("Score: " + board.getScore());
    IO.println("Undone: " + board.undo());
    IO.println("Undone: " + board.undo());
    IO.println("Score: " + board.getScore());
    IO.println("Redone: " + board.redo());
    IO.println("Score: " + board.getScore());
}
