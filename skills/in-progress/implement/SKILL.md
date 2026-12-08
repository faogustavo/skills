---
name: implement
description: Build the tickets of a feature test-first, with a review and a commit for each ticket. Run one ticket or all open tickets, in parallel when the project allows it. Use after `to-tickets`, or when the user says "implement", "build the tickets", or "build ticket 03". Not for work with no spec and tickets, which starts with `to-spec`.
license: MIT
metadata:
  internal: "true"
  requires: "dev-workflow tdd do-code-review"
---

# Implement

Build each ticket test-first, review it, and commit it. The status lines of the tickets show the progress, so a new session can continue the run.

Load the `dev-workflow` skill to find the work folder and the ticket format.

Only the main agent writes the ticket files. A worker reports to the main agent and does not edit a ticket file.

## 1. Prepare the run

1. Read `spec.md`, `tickets/README.md`, and the tickets of the run. The run is the ticket that the user names, or each ticket that is not `done`.
   - When the user names or pastes an external item, get its URL or its ID. Search the `Source:` lines in the work folder for it. Use the feature or the ticket that has it.
   - When no feature has the item, or the feature has no tickets, tell the user the next step: `to-spec` or `to-tickets`. Then stop.
2. Run `git status`. When the working tree has changes that are not part of the run, ask the user what to do with them.
3. When you are in a linked worktree, stay in it. When the current branch is the default branch, create a feature branch. Use the branch naming rule of the project, if it has one.
4. Ask the user one question about commits. Propose this rule: commit each ticket after its review passes, and ask no more in this run. A yes covers each commit of this run in this session. After a no, ask before each commit.
5. When the run has two or more tickets, do step 2 of `dev-workflow` to get the parallel setting and the worker limit.
6. Run the unit suite one time on the feature branch. Use the command in `tickets/README.md`. Record each failure as a failure from before the run. When the command is `none`, record that the run has no baseline.

A ticket with the status `in-progress` comes from an earlier session. Run `git worktree list` and `git branch` to find its worktree or its branch.

- When the feature branch has a merge commit of the ticket branch, the merge is done. Go to step 4 of the parallel list in step 5.
- When a worktree of the ticket exists, continue the ticket in that worktree.
- Otherwise, read its changes in the main working tree, and finish it before you start another ticket there.

Done when you are on a feature branch, you have the answer about commits, you know if the run is parallel, and you have the baseline run.

## 2. Pick the next tickets

A ticket is ready when its status is `open` and each of its blockers is `done`.

- When the run is not parallel, take the first ready ticket in the order of `tickets/README.md`.
- When the run is parallel, take ready tickets up to the worker limit. Do not run two tickets at the same time when their `Files:` lines share a file.

Start a ticket in the main working tree only when it has no code changes from another ticket. When a `blocked` ticket left changes, ask the user whether to stash them.

When no ticket is ready and some tickets are not `done`, tell the user which blockers stop them. Then go to step 6.

Done when you have the next tickets, or no ticket is ready.

## 3. Build the ticket

1. When the ticket has `Door: one-way`, ask the user before you start it. Ask even after a yes about commits.
2. Set the status of the ticket to `in-progress`.
3. Load the `tdd` skill to build the behavior of the ticket. Use its acceptance criteria as the behaviors, and its test level.
4. Obey the shared decisions in `tickets/README.md` and the technical notes of the ticket.
5. When the code needs a file that is not on the `Files:` line, add the file to the line.

When the ticket shows a gap in the spec, or a shared decision that does not work, stop the ticket. Set it to `blocked` with the reason, and tell the user. Do not change the spec or a shared decision without the user.

In a parallel run, each ticket goes to its own worker:

- The worker is a subagent in its own git worktree, on the branch `ticket/<NN-slug>` from the feature branch.
- Give it the path of `tickets/README.md`, the path of the ticket, and the instruction to use the `tdd` skill. When you know the path of the `tdd` skill file, give that path too.
- Tell it these limits: it does not commit, it does not edit a ticket file, and it does not start a subagent.
- Tell it to report the files that it changed, its test runs, and each file that is not on the `Files:` line.
- Tell it to stop and report when it needs a decision from the user. Then set the ticket to `blocked` and ask the user.

When a worker reports, read the diff in its worktree. Run the focused command of the ticket yourself. Do not trust the report alone.

When a worker reports a new file, add it to the `Files:` line. When a running ticket lists the same file, stop the worker. Set the ticket to `open`, and keep its branch. After the other ticket is `done`, continue the ticket from its kept branch in a new worktree.

Done when the tests of the ticket pass, or the ticket is `blocked`.

## 4. Review the ticket

Load the `do-code-review` skill to review the changes of the ticket. Give it these inputs:

- The target: the changes of the ticket in the main working tree, or in the worktree of the worker.
- The spec: the ticket file, `tickets/README.md`, and `spec.md`.

Then do the fix loop:

1. Fix each Critical finding and each required finding. A required finding has no label.
2. Write each Nit, Optional, and FYI finding, and the dead code, in the "Review notes" of the ticket. Do not fix them in this loop.
3. Review the fixes with the re-review of `do-code-review`. Give it the findings and the diff of the fixes.
4. Stop after 3 rounds. When a Critical or required finding is still open, set the ticket to `blocked`. Write the findings in "Review notes", and tell the user.

In a parallel run, send the findings to the worker of the ticket. When that worker cannot take more work, start a new worker in the same worktree.

Done when the verdict is "Approve", or the ticket is `blocked`.

## 5. Commit the ticket

Commit only after a yes in step 1. Otherwise, ask the user before each commit. Use the message rule of the project. When it has none, start the message with the number and the title of the ticket.

In the main working tree:

1. Set the status of the ticket to `done`. Check the boxes of its acceptance criteria.
2. Run `git status`. Stage by path each file that the ticket changed, and the ticket file. Do not stage other files.
3. Commit.

In a parallel run:

1. In the worktree, stage by path each code and test file that the worker changed. Commit.
2. Merge the branch of the worktree into the feature branch with `git merge --no-ff`. The merge commit shows a later session that the merge is done.
3. When the merge has a conflict, solve it only when the solution needs no choice about behavior. An example is two new imports. Otherwise, stop the merge with `git merge --abort`. Set the ticket to `open`, and keep its branch. Build the ticket again later in the main working tree, with no other ticket at the same time.
4. After a merge with no open conflict, run the focused command of the ticket and the unit suite on the feature branch. A failure from before the run does not count.
5. When a test fails because of the merge, fix it with the `tdd` skill on the feature branch. When the fix needs a choice about behavior, set the ticket to `blocked` and tell the user.
6. When the tests pass, remove the worktree. Set the ticket to `done`, check its boxes, and commit the ticket file on the feature branch.

Done when the code of the ticket is in a commit on the feature branch, and its status is `done`.

## 6. Repeat and report

Go back to step 2 until no ticket is ready. A `blocked` ticket stops only the tickets that need it.

When your context gets large, stop after a commit. Tell the user the next ticket. A new session continues with this skill.

Give the user a report:

- Each ticket that is `done`, with its commit.
- Each ticket that is `blocked`, with the reason.
- The review notes that need a decision from the user.
- The test runs from the `tdd` reports.
- The failures from before the run, from the baseline run in step 1.

When each ticket of the feature is `done`, tell the user that the next step is `do-ship`.

Done when each ticket of the run is `done` or `blocked`, or you stopped and named the next ticket, and the user has the report.
