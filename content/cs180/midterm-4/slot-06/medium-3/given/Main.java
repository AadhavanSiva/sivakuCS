// Complete: you do not need to open or change this file.

void main() {
    NumberStack stack = new QueueStack(new LinkedNumberQueue(), new LinkedNumberQueue());
    stack.push(1);
    stack.push(2);
    stack.push(3);
    IO.println("Popped: " + stack.pop());
    IO.println("Top: " + stack.peek());
    IO.println("Popped: " + stack.pop());
}
