# Q2: Two wrong tests

An AI agent wrote the five JUnit 5 tests in `MeterTest.java` from the comments in `Meter.java`. Three of them are
right. Exactly two are wrong: each one expects something the comments do not say, so it fails on a correct meter.

Repair the two wrong tests in `MeterTest.java` so that they check what the comments say. Keep all five tests with
their names: a test that is removed, renamed or disabled does not count, and the question then scores 0. You may add
more tests.

Your tests are run against a correct `ParkingMeter` and against two others, each with one bug that the agent's wrong
tests would have let through. You score 2 points if all your tests pass on the correct `ParkingMeter`, and 7 points
for each buggy one where at least one of your tests fails. **If any of your tests fails on the correct
`ParkingMeter`, the question scores 0**, so test what the comments say, limits included.

Press Test to run your tests. The visible test, worth 0 points, runs them on the correct `ParkingMeter` and says
which of them failed there and why, so it shows you the two wrong tests; the hidden tests carry all the points.
