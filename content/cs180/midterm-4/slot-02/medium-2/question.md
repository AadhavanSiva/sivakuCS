# Q2: Catch the agent's flaws

An AI agent wrote `AgentBarrel.java` from the comments in `RainBarrel.java`. Its code has exactly three flaws: places
where it does not do what the comments say.

Write JUnit 5 tests in `BarrelTest.java` that expose them. Create barrels with `new AgentBarrel()`. Your tests are
run against a correct `AgentBarrel` and against three others, each with one of the agent's flaws.

You score 1 point if all your tests pass on the correct `AgentBarrel`, and 5 points for each flawed one where at
least one of your tests fails. **If any of your tests fails on the correct `AgentBarrel`, the question scores 0**, so
test what the comments say, not what the agent's code does. The starter's one test passes on the correct class.

Press Test to run your tests. The visible test, worth 0 points, runs them on the correct `AgentBarrel` and says which
of them failed there; the hidden tests carry all the points.
