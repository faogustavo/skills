# Red flags before the verdict

Read this file before you give the verdict in step 9.

## Excuses and the facts

| Excuse | Fact |
| ------ | ---- |
| "It works, so it is good enough." | Working code that is hard to read, unsafe, or badly structured creates debt that grows. |
| "I wrote it, so I know it is correct." | Authors do not see their own assumptions. Each change gets better with another reader. |
| "We will clean it up later." | Later does not come. The review is the gate. Require the cleanup before the merge. |
| "Code from an agent is probably fine." | Code from an agent needs more care. It looks correct even when it is wrong. |
| "The tests pass, so it is good." | Tests are necessary but not sufficient. They do not find structure, security, or readability problems. |
| "The refactor makes it cleaner." | Moved complexity is not less complexity. If the reader keeps the same number of concepts in mind, the structure is not better. |
| "It is only a small addition to this file." | Small diffs also push files past a healthy size and add branches to unrelated flows. Judge the result, not the size of the diff. |
| "It is only a version upgrade." | An upgrade is a change of behavior that you did not write. Read the changelog. |
| "One change for all upgrades saves time." | When a bulk upgrade breaks the build, nobody knows which package caused it. |

## Red flags

- A change merged with no review.
- A review that only checks that the tests pass.
- "Looks good" with no evidence of a review.
- A security-sensitive change with no security review.
- A change that is too large to review well. Ask for a split.
- A bug fix with no regression test.
- Findings with no severity label.
- An accepted "I will fix it later".
- A refactor that moves code and does not reduce the concepts that a reader must keep in mind.
- A change that makes a large file larger and does not split it.
- New conditions spread into unrelated code paths.
- A new helper that copies an existing helper, or feature logic in a shared module.

## Presumptive blockers

For each item below, show the problem and propose the simpler design. Make it a required finding only when the change makes the structure worse:

- A refactor that moves complexity and does not reduce it.
- A change that pushes a file past a healthy size with no split.
- Feature logic added to a shared module.
- A near-copy of an existing helper.
- A silent fallback that hides an unclear rule.

## Final checklist

- [ ] I know what the change does and why.
- [ ] The change matches the spec, or I wrote "No spec available".
- [ ] Edge cases and error paths are handled.
- [ ] The tests cover the change. A mutation ran, or I wrote why it did not.
- [ ] Names are clear, and the logic is straight.
- [ ] The change follows the existing patterns and adds no needless coupling.
- [ ] No secrets, input is validated at boundaries, and authorization is in place.
- [ ] No call for each item, and no unbounded operation.
- [ ] I checked each claim of the author.
- [ ] Each finding has evidence and a label.
