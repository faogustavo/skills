# Failures that occur only on some runs

Read this file when the failing command of step 1 fails on some runs and passes on others.

## Measure the failure rate

1. Run the command many times in a loop. Count the failures.
2. Record the rate, such as "4 failures in 50 runs".
3. Choose a run count that gives 5 or more failures before the fix.

A fix is proved when the same run count gives no failure. One pass after the fix proves nothing.

## Find the kind of cause

Check each kind. Change one condition at a time, and measure the rate again.

| Kind | Examples | How to make it occur more often |
| --- | --- | --- |
| Timing | A race between two threads, a timeout, an order of events that is not fixed | Add load, add a delay at one point, run on fewer or more CPU cores |
| Environment | A version of a tool or a library, the time zone, the locale, a setting, the network | Run in the environment of the report. Compare each value with yours |
| State | A cache, data from an earlier run, a test that changes shared state for the next test | Run the failing test alone, then after each other test. Clear the state before each run |
| Data | One input, a size limit, an encoding, a value at a boundary | Get the input of the report. Run with the boundary values |

When a test fails only in the full suite, another test leaves state behind. Run the suite in halves to find that test.

## When the rate stays at zero

When you cannot make the failure occur, stop. Give the user each condition that you changed and its result. Ask for more data from the report, such as logs, the environment, or the exact input.
