// Complete: you do not need to open or change this file.

import java.util.Arrays;

void main() {
    Playlist songs = new Playlist();
    songs.addLast(31);
    songs.addLast(8);
    songs.addLast(17);
    songs.addFirst(5);
    IO.println("Songs: " + Arrays.toString(songs.toArray()));
    IO.println("get(0): " + songs.get(0));
    IO.println("get(3): " + songs.get(3));
    IO.println("Size: " + songs.getSize());
}
