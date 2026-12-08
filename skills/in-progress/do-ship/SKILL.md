---
name: do-ship
description: Finish a feature branch. Review the whole branch, run each test suite and CI check, write the pull request, then open it, merge it, or keep the branch. Use after `implement`, or when the user says "ship it", "finish the branch", "open the PR", or "wrap up the feature". Not for a review only, which uses `do-code-review`. Not for a production release or a deploy.
license: MIT
metadata:
  internal: "true"
  requires: "dev-workflow do-code-review"
---

# Do ship

Finish a feature branch so that a person can merge it with confidence. Do not push or merge without a yes from the user.

Load the `dev-workflow` skill to find the work folder and the file formats.

## 1. Check the state

1. Find the spec and the tickets of the feature. When the branch has no spec, skip the parts of this skill that need it.
2. Check that each ticket is `done`. When a ticket is not `done`, tell the user. Ask whether to ship without it.
3. Run `git status`. When the working tree has changes, ask the user what to do with them.
4. Find the base branch: the default branch, or the branch that the user names.
5. Ask the user one question about commits. Propose this rule: commit the fixes and the status changes of this run, and ask no more. After a no, ask before each commit.

Done when you know the base branch, the working tree is clean, and you have the answer about commits.

## 2. Review the branch

Load the `do-code-review` skill to review the whole branch from the merge base with the base branch. Give it `spec.md` and `tickets/README.md` as the spec.

When the branch has one ticket, and the ticket is `done`, its review passed. Skip this step, and say so in the report.

Each ticket had its own review. This review looks for problems that cross tickets. Examples: duplicate code, two names for one thing, or a shared decision that two tickets used in different ways.

Then do the fix loop:

1. Fix each Critical finding and each required finding. For a wrong behavior, write a failing test first, then the fix.
2. Commit the fixes with the answer from step 1. Stage the files by path.
3. Review the fixes with the re-review of `do-code-review`. Give it the findings and the diff of the fixes.
4. Stop after 3 rounds. Give each open finding to the user. Ask whether to ship with it.

Done when the verdict is "Approve", the user accepts each open finding, or you skipped the review for a branch with one ticket.

## 3. Run each check

1. Run the unit suite and the integration suite.
2. Run the full end-to-end suite. The feature ends here, so the full suite runs here.
3. Read the CI configuration of the project. Run each automated check that CI runs and that this machine can run, such as the lint, the static analysis, and the build.
4. Fix each failure that the branch caused. To find the cause, run the failing check on the base branch. Commit the fixes with the answer from step 1.
5. Record each check with its command and its result. For a check that could not run, record the reason.

Done when each check passed, failed on the base branch too, or has a reason that it could not run.

## 4. Close the files

Set the status of each ticket to `done`. When the feature has a spec, set its status to `done` too. Commit the status changes with the answer from step 1.

Done when the spec and the tickets are `done`, and the working tree is clean.

## 5. Write the pull request

Search the repo for a file that holds a pull request template.

- When a template exists, fill each section of it. Check a box only after you checked the item. Leave the other boxes for the user.
- When no template exists, read [references/pr-body.md](references/pr-body.md) and use its sections.

Always add two sections, even when the template does not have them:

- **Checks**: each check from step 3, with its result.
- **One-way or two-way door**: state whether a revert of the merge undoes the change. A one-way door is a change that a revert does not undo, such as a data migration, a removed public interface, or a sent message. For a one-way door, state what makes the change safe. When a ticket has `Door: one-way`, the change is a one-way door.

When the spec has a `Source:` value, link it in the body.

Use the title rule of the project. When it has none, write the goal of the spec in one line.

Done when the body has each section of the template, the checks, and the door section.

## 6. Finish the branch

Show the user the title and the body. Offer three options:

1. **Open a pull request**: push the branch and open the pull request. Use the command-line tool of the code host, if available. Otherwise, give the user the body and the push command.
2. **Merge locally**: merge the branch into the base branch with the merge style of the project. When the merge has a conflict, stop and ask the user. After the merge, run the unit suite and the integration suite again.
3. **Keep the branch**: do nothing more.

The choice of the user is the yes for that push or merge. Do not remove a branch or a worktree without a separate yes.

Give the user the link of the pull request or the merge commit, the result of each check, and the door section.

Done when the user chose an option and it is complete.
