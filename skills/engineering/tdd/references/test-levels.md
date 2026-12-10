# Test levels

Read this file when you choose the level of a test.

## The levels

| Level | What it covers | Resources | Speed | How many |
| --- | --- | --- | --- | --- |
| Unit | One unit of logic, through its public interface | One process. No network, no disk, no database. | Milliseconds | As many as possible |
| Integration | Some components together, almost end to end | Local resources only, such as a test database or a fake server. No device and no emulator. | Seconds | Some |
| End-to-end | A full user flow in the real app | A device, an emulator, a browser, or external services | Minutes | Few |

Most tests are unit tests. Fewer tests are integration tests. Few tests are end-to-end tests.

## Choose a level

1. Is the behavior pure logic with no side effects? Use a unit test.
2. Does the behavior cross a boundary, such as a database, a file, or an API? Use an integration test.
3. Is the behavior a critical user flow that only the real app shows? Use an end-to-end test.

Push the test down to the fastest level that can still fail for the right reason. Use a slower level only when a faster level cannot show the break.

An external service or library that you do not own needs one or more tests against a local copy or the real library. Unit tests with a double do not cover it.

## When each level runs

| Moment | What runs |
| --- | --- |
| Each red, green, and refactor step | The focused test only |
| End of the task | The unit suite and the integration suite |
| A task that adds an end-to-end test | That end-to-end test, one time each for red, green, and after the refactor |
| End of the feature | The full end-to-end suite |

A slow test runs one time each for red, green, and after the refactor. Do not run it after each small edit.
