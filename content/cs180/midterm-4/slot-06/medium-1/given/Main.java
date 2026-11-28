// Complete: you do not need to open or change this file.

void main() {
    MinStack stack = new LowStack(new LinkedStack(), new LinkedStack());
    stack.push(5);
    stack.push(3);
    stack.push(8);
    IO.println("Smallest: " + stack.min());
    IO.println("Popped: " + stack.pop());
    IO.println("Popped: " + stack.pop());
    IO.println("Smallest: " + stack.min());
}
