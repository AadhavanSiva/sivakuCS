# Q2: Repair the agent's tests

An AI agent wrote the five JUnit 5 tests in `SpeakerTest.java` from the comments in `Speaker.java`. Two of them are
right. Exactly three are bad:

- one disagrees with the comments;
- one can never fail, whatever the speaker does;
- one passes on a correct speaker but does not test what its name says.

Repair the three bad tests in `SpeakerTest.java`. Keep all five tests with their names: a test that is removed,
renamed or disabled does not count, and the question then scores 0. You may add more tests.

Your tests are run against a correct `SmartSpeaker` and against three others, each with one bug that the agent's
bad tests let through. You score 1 point if all your tests pass on the correct `SmartSpeaker`, and 5 points for each
buggy one where at least one of your tests fails. **If any of your tests fails on the correct `SmartSpeaker`, the
question scores 0**, so test what the comments say.

Press Test to run your tests. The visible test, worth 0 points, runs them on the correct `SmartSpeaker` and says
which of them failed there; the hidden tests carry all the points.
