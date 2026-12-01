# Q2: Repair the timer tests

An AI agent wrote the five JUnit 5 tests in `TimerTest.java` from the comments in `Timer.java`. Two of them are right.
Exactly three are bad:

- one disagrees with the comments;
- one can never fail, whatever the timer does;
- one passes on a correct timer but does not test what its name says.

Repair the three bad tests in `TimerTest.java`. Keep all five tests with their names: a test that is removed, renamed
or disabled does not count, and the question then scores 0. You may add more tests.

`set` must **throw** an `IllegalArgumentException` for a value it does not accept. A test that a call throws must
fail when the call does not throw: use `assertThrows` (see the reference sheet).

Your tests are run against a correct `KitchenTimer` and against three others, each with one bug that the agent's bad
tests let through. You score 1 point if all your tests pass on the correct `KitchenTimer`, and 5 points for each buggy
one where at least one of your tests fails. **If any of your tests fails on the correct `KitchenTimer`, the question
scores 0**, so test what the comments say.

Press Test to run your tests. The visible test, worth 0 points, runs them on the correct `KitchenTimer` and says
which of them failed there; the hidden tests carry all the points.
