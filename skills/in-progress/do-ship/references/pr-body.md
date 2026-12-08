# Pull request body

Read this file when the project has no pull request template.

Write for a reviewer who did not read the spec. Keep each section short. Remove a section that has nothing to say, except "Checks" and "One-way or two-way door".

```
## Summary

<What changes for the user, and why, in two or three sentences.>
Spec: <path of spec.md>
Source: <the Source: value of the spec, or remove this line>

## Changes

- <ticket number and title>: <the change in one line>

## Evidence

<The tests that show each user story. Add output or screenshots when the change has a visible part.>

## Checks

| Check | Command | Result |
| --- | --- | --- |
| Unit suite | <command> | passed |

## One-way or two-way door

Two-way door: a revert of this merge undoes the change.

or

One-way door: <what a revert does not undo>. <what makes it safe>.

## Risk

<What can break, who sees it, and how to notice it.>

## Out of scope

<What this pull request does not do, and where it goes instead.>
```
