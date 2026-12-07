# Change size and change descriptions

Read this file for a large diff, a large file that grows, or a review of the change description.

## Size

Small, focused changes are easier to review, faster to merge, and safer to deploy. Use these targets:

| Changed lines | Verdict |
| ------------- | ------- |
| About 100 | Good. One person can review it in one session. |
| About 300 | Acceptable if it is one logical change. |
| About 1000 | Too large. Ask the author to split it. |

Also look at the size of each file, not only the size of the diff. A small diff can push a file past a healthy size. About 1000 total lines in one file is a signal to inspect, not a hard limit. When a change makes a large file larger, ask the author to extract helpers or modules first. Split first, then add.

One change does one thing. It includes its tests, and the system works after the merge. It is one part of a feature, not the whole feature.

A large change is acceptable when it deletes whole files or comes from an automatic refactoring. In that case, the reviewer checks the intent, not each line.

Keep refactoring and new behavior in separate changes. A change that does both is two changes. Small cleanups, such as a rename, can stay if the reviewer agrees.

## How to split a large change

| Strategy | How | When |
| -------- | --- | ---- |
| Stack | Send a small change. Start the next change on top of it. | Each part needs the part before it. |
| By file group | Send separate changes for groups that need different reviewers. | The change crosses several areas. |
| Horizontal | Send the shared code or stubs first. Then send the code that uses them. | The architecture has layers. |
| Vertical | Send small slices of the feature, each one complete through all layers. | Feature work. |

## The change description

Each change needs a description that a reader understands without the diff.

- **First line.** Write it short and in the imperative mood: "Delete the unused export job", not "Deleting the unused export job". A person who searches the history must understand the change from this line.
- **Body.** Say what changes and why. Give the context, the decisions, and the reasons that the code does not show. Link the issue, the benchmark results, or the design document. State the known weak points of the approach.

Flag vague descriptions, such as "Fix bug", "Fix build", "Add patch", "Phase 1", or "Add helper functions".
