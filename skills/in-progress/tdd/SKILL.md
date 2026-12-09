---
name: tdd
description: Build or fix code test-first with a red-green-refactor loop, at the fastest test level that proves the behavior. Use when you implement logic, fix a bug, or change behavior, even when the request does not mention tests. Also use when the user says TDD, red-green-refactor, failing test, or regression test. Not for a bug with an unknown cause, which starts with `do-debug`.
license: MIT
metadata:
  internal: "true"
  uses: "do-debug"
---

# Test-driven development

A test proves a behavior only if you saw it fail for the right reason. Write the test first. Watch it fail. Then write the code.

Work in slices. A slice is one behavior: one test and the code for it. Finish one slice before you start the next. Do not write all the tests first.

Keep these rules in each step:

- Fix the code, not the test. Do not change a test to match wrong code.
- Do not weaken an assertion unless the expected behavior changed. Then state the reason.
- Do not run the same command two times with no change between the runs. Do not run a test again and again until it passes.
- Exception: to check if a failure is flaky, run the same test one more time with no change.
- A flaky test has a cause. Find the cause, or record it for the report.

## 1. Find the test commands

Find the commands in the documentation of the project. Read these sources in this order:

1. The instructions file of your agent, such as `AGENTS.md` or `CLAUDE.md`.
2. The README and the contributing guide.
3. The build files and the CI configuration.

Check each command from the docs against the build files and the CI configuration. When two sources give different commands, use the command that CI runs, and tell the user.

Do not assume a default command. Do not use a command from memory, from an earlier session, or from a copy in another file.

Record these commands:

- The focused command: the command that runs one test or one test file.
- The command that runs the suite of each test level: unit, integration, and end-to-end.
- Each check that the docs say to run before a commit, such as the lint, the type check, or a project gate.

Load each skill in your skill list that extends `tdd` and matches the stack of the project.

Done when you have the focused command, the command for each test level or "none", and the checks before a commit.

## 2. Decide if a test is worth it

A test needs an independent source of truth: a spec, a worked example, a bug report, or a known value. Without one, the expected value repeats the code, and the test cannot fail.

- When the change has a source of truth, continue to step 3.
- When the change has none, use the closest check instead. The closest check is a build, a script, or one run of the app. Record the reason for the report.

Configuration, glue code, docs, and plain wiring often have no source of truth.

No test is better than a bad test.

Exception: you change existing code that has no tests and no spec. Before you change it, write a test that pins its current output. Name the test for the behavior. This test protects the existing behavior only. Test the new behavior with a source of truth, as the first bullet says. If the current behavior looks wrong, report it. Do not change it in the same slice.

Done when you chose the test loop, or you recorded the closest check and the reason.

## 3. Choose the seam, the level, and the behaviors

A seam is the public boundary where a test observes behavior. Test at a seam. Do not test private internals.

Choose the fastest test level that can fail for the right reason. Read [references/test-levels.md](references/test-levels.md) when you choose a level.

- When the seam is clear, state it in one line and continue. Examples: an existing test file covers the interface, or a bug has a clear reproduction point.
- When the seam is new, or two or more seams are real options, ask the user. Give each option with one line on what it catches and one line on what it misses.

List the behaviors of the task, from the simplest to the hardest. Each behavior becomes one slice.

Done when you stated the seam and the test level, and the list of behaviors exists.

## 4. Red: write one failing test

Read [references/good-tests.md](references/good-tests.md) when you write or change a test.

1. Name the break. This is the production change that makes the test fail. If you cannot name one, change the test.
2. Write one test for one behavior.
3. Run the focused command.
4. Read the failure. It must fail on the assertion, because the behavior is missing. The failure must come from the break that you named, not from another cause.
5. A typo or a setup error is not red. Fix the test and run it again.
6. If the test cannot compile because the code does not exist, add an empty stub. Run the test again. The stub must fail the assertion.
7. If the test passes at once, it tests behavior that exists. Change the test.

For a bug, write a test that reproduces the bug before you change the code. Load the `do-debug` skill, if available, when the cause of the bug is unknown. When the fix touches more than one unit, send a subagent, if available. Give it the bug report, the seam, and the focused command. Do not give it your planned fix. It writes the failing test. Then you run the test and see red.

If you cannot run the test, write it. Record that it did not run. Give the user the exact command and the output that you need back. Do not report a red or a green that you did not see.

Done when you saw the test fail on its assertion, or you recorded why it could not run.

## 5. Green: write the minimum code

Write the least code that makes the test pass. Do not add behavior that no test needs. Run the focused command.

If the test still fails, change the code. Do not change the test.

Done when the new test passes and the tests of the earlier slices pass.

## 6. Refactor

With all tests green, clean the code that you touched:

- Remove duplication.
- Improve names.
- Extract a helper when it makes the code clearer.

Do not add behavior. Run the focused command after each change. For an end-to-end test, run it one time, after the refactor.

When a test is red, do not refactor. Note the refactor, and do it after green.

Then do the slice check:

- Run the checks before a commit from step 1.
- Read the diff of the slice. Remove debug code, stray edits, and changes that the task does not need.

Done when the code is clean, the slice check passes, and the tests are still green.

## 7. Repeat

Return to step 4 for the next behavior on the list. Use what the last slice showed to choose the next test.

Write a new test for the new behavior. Do not add assertions to an earlier test.

Done when each behavior on the list has a test, or a recorded reason from step 2.

## When the code came first

Use this section instead of steps 4 and 5 when the code exists before its test. Do steps 1 to 3 first. Keep the code, and prove the test with a break check:

1. Write the test.
2. Save the code, for example with a commit or a stash.
3. Break the behavior with a small edit, or remove the change.
4. Run the test. It must fail on its assertion. If a different test fails, or no test fails, your test does not check this behavior. Change the test.
5. Restore the saved code.
6. Run the test. It must pass.

Then continue with step 6.

Done when you saw the test fail with the broken code and pass with the restored code.

## 8. Finish the task

After the last slice, do these steps:

1. Do the mutation check in thought. Do not run a tool. Read [references/good-tests.md](references/good-tests.md) when you list the mutations.
   - List the realistic mutations of the code that you touched.
   - Each mutation must make one or more tests fail.
   - For each mutation that no test catches, do steps 4 to 6 to add a test. Or record why the behavior needs no test.
2. Run the unit suite and the integration suite.
3. Fix each failure that your change caused. To find the cause, run the failing test on the code from before your change. If it also fails there, record it as "not caused by this change".
4. Before you call a failure flaky, use the flaky rule at the top.
5. Run an end-to-end test only if this task added it. The full end-to-end suite runs at the end of the feature.
6. For each level that you could not run, record the exact command for the user.

Done when the mutation check is complete, and each suite that you could run has no failure from your change.

## 9. Report

Give evidence, not only a result:

- The run where the test failed before the change, with the failure. For code that came first, this is the break-check run.
- The run where the test passed after the change.
- The mutations that you listed, and the result for each.
- The test levels that ran, and the levels that you skipped, each with a reason.
- Each change that used the closest check instead of a test, with the reason from step 2.
- The exact commands that the user must run, each with the output that you need back.

Report each test failure by name, including a failure that you did not cause.

Done when the report has each item above that applies.
