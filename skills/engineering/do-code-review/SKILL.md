---
name: do-code-review
description: Review a code change for correctness, spec fit, readability, architecture, security, and performance. Report each finding with evidence and a severity, then give a verdict. Use when the user asks to review a diff, a branch, a commit, or a pull request, or asks for a review before a merge.
license: MIT
compatibility: "The dependency check runs python3 and needs network access. Without them, the review marks dependencies as not checked."
metadata:
  source: "https://github.com/addyosmani/agent-skills"
---

# Do a code review

Approve a change when it makes the health of the code better, even if it is not perfect. Perfect code does not exist. Do not block a change because you would write it in a different way. If the change improves the code and follows the conventions of the project, approve it.

## Honesty

- Do not approve without a real review. "Looks good" without evidence helps nobody.
- Give a real problem its real size. Do not call a bug that will reach users "a minor concern".
- Give numbers when you can: "one more query for each item in the list", not "this can be slow".
- When an approach has clear problems, say so directly. Propose an alternative.
- Do not agree only to please the author. Agreement without reasons is a failure of the review.
- Write about the code, not about the person.
- When the author has full context and disagrees, accept the decision of the author.
- Give code from an agent more care, not less. It looks correct even when it is wrong.

Read [references/disagreements.md](references/disagreements.md) when the author disputes a finding, or when you review for a team.

## 1. Pin the scope

1. Get the target: a fixed point (a commit, a branch, or a tag), the working tree, or a pasted diff. If the user gives no target, ask.
2. For a fixed point, diff from the merge base: `git diff --merge-base <ref>`. Add the untracked files. Read the commit log of the range.
3. Check that the ref exists and that the diff has changes. If it has none, tell the user and stop.
4. Before you run a command on the code, check that the working copy holds only the reviewed change. Use `git status --short` and `git rev-parse HEAD`:
   - For a fixed point, the status is empty and HEAD is the reviewed commit.
   - For the working tree, the status shows only the reviewed files.
   - For a pasted diff, you cannot run the code. Review it by reading.

A working copy can contain edits from another session. Evidence from such a copy can describe code that is not in the change. Prefer commands with output that you can parse. Prefer commands that ask no questions.

Done when you know the exact diff, it has changes, and you know its commit or that it has none.

## 2. Find the intent and the spec

Find what the change must do. Look in this order:

1. The commit messages, and the issues or documents that they name.
2. A spec that the user names.
3. The spec or plan folders of the repo.
4. The user. Ask.

Treat the spec as the intent of the change. Do not treat it as a contract for each line. If no spec exists, write "No spec available" in the report.

Done when you can state the intent in one sentence, and you know the spec or know that none exists.

## 3. Load the companions

Load each skill in your skill list that extends `do-code-review` and matches the stack of the project.

A companion adds checks for one stack, such as one platform or one standard. Use its checks in the axes of step 6.

Done when you loaded each matching companion, or you know that none matches.

## 4. Choose the reviewer

The author of a change does not see its own assumptions. A reviewer with a new context finds more.

- If your agent can start a subagent, give the review to one subagent with a new context. To write its brief, read [references/reviewer-brief.md](references/reviewer-brief.md).
- If your agent lets you choose the model, give the reviewer a different model. Different models miss different problems.
- If your agent cannot start a subagent, do steps 5 to 8 yourself. Read the diff as if a stranger wrote it.

Done when the reviewer has the brief, or you start step 5 yourself.

## 5. Review the tests first

The tests show the intent and the coverage of the change. Check these points:

- Tests exist for the change. A bug fix has a regression test.
- The tests check behavior, not implementation details.
- The tests cover the edge cases, and their names describe the behavior.

Then test by experiment whether the tests catch a regression:

1. Copy one changed file.
2. Invert one condition that the change adds. For example, remove a negation, or change "and" to "or".
3. Run the test suite.
4. Restore the file from the copy. Check that the file is the same as before.

If the suite still passes, write a finding. Name the test case that is missing.

Done when you ran at least one mutation, or you wrote why you could not run one.

## 6. Review along the axes

Check each changed file against the five axes. The project's own rules come before the rules below. Do not report a problem that a linter or formatter of the project already catches.

**Correctness.**
- Check that the code does what the spec and the tests say.
- Compare the change with the spec. List each requirement that is **Missing**, each addition that is **Extra**, and each requirement that is **Misunderstood**. Quote the spec line for each.
- Check edge cases: empty input, missing values, and boundary values.
- Check the error paths, not only the expected path.
- Look for off-by-one errors, race conditions, and inconsistent state.

**Readability and simplicity.**
- Check that names describe their content and follow the project's conventions. A name such as `temp`, `data`, or `result` needs context.
- Check that related code is together and that module boundaries are clear.
- Check that the control flow is straight. Flag nested conditional expressions and deep chains of callbacks.
- Flag clever code that a simpler version can replace.
- Ask whether fewer lines can do the job. 1000 lines where 100 lines are sufficient is a failure.
- Check that each abstraction is worth its complexity. Do not generalize before the third use.
- Check that comments explain intent that is not obvious. Flag comments that repeat obvious code.
- Find code that the change made unreachable or unused. List it for the "Dead code" part of the report.
- Flag dead code: variables kept only to silence a warning, compatibility shims, and comments that mark removed code.
- Flag a new condition added to an unrelated flow. It is a design problem, not a nit. Move the logic to its own helper, state, or policy.
- Flag repeated conditions on the same shape of data. They show a missing model or dispatcher. A "temporary" branch usually stays.

**Architecture.**
- Check that the change follows the existing patterns. A new pattern needs a reason.
- Check the module boundaries and the direction of dependencies. Flag circular dependencies.
- Check that the level of abstraction fits. Flag code that is over-engineered or too coupled.
- Flag duplicated code that must be shared, and a near-copy of an existing helper.
- Flag logic for one feature in a shared module. Keep the logic in the layer that owns it.
- Do not accept drift from the architecture as normal, even when the codebase already has some.
- Ask whether a refactor removes complexity or only moves it. Count the concepts that a reader must keep in mind. If the count stays the same, the code is not cleaner. Prefer to delete an abstraction, not to polish it.
- Make type boundaries explicit. Question type escapes, casts, optional values, and silent fallbacks that hide an unclear rule.

**Security.**
- Check that the code validates input at each system boundary.
- Check that secrets stay out of code, logs, and version control.
- Check authentication and authorization where the change needs them.
- Treat data from outside as untrusted: user content, other services, logs, configuration files, and model output.
- Check that untrusted data never reaches a query, a command, a file path, or rendered output without parameters or encoding.
- Check that new dependencies come from trusted sources and have no known vulnerabilities.

Read [references/security.md](references/security.md) when the change touches a trust boundary, authentication, secrets, files, dependencies, or model input.

**Performance.**
- Flag a call to a data store or service for each item in a list.
- Flag unbounded loops, unbounded reads, and lists with no pagination.
- Flag blocking operations that must be asynchronous.
- Flag large objects that the code creates on a hot path.
- Flag work that the code repeats with the same input, such as rendering or calculation.

Read [references/performance.md](references/performance.md) when the change touches a hot path, a cache, a data store, or a list that grows.

When you flag a structure problem, propose the change, not only the problem. Use one of these moves:

- Replace a chain of conditions with a typed model or an explicit dispatcher.
- Merge duplicate branches into one clear flow.
- Separate the orchestration from the business logic.
- Move feature logic out of a shared module, into the module that owns the concept.
- Use the existing helper, not a new near-copy.
- Make a type boundary explicit, so that the branches after it disappear.
- Delete a wrapper that only passes calls through.
- Extract a helper, or split a large file into focused modules.

Prefer the move that removes parts. Do not choose a move that only spreads the same complexity.

When the change adds, removes, or upgrades a dependency, or changes a lockfile, read these files:

- [references/dependencies.md](references/dependencies.md)
- [references/osv.md](references/osv.md), to check the changed packages for known vulnerabilities with `python3 scripts/osv_check.py`
- the "Dependency security" section of [references/security.md](references/security.md)

Read [references/change-size.md](references/change-size.md) in these cases:

- The diff has more than 300 changed lines.
- The change makes a large file larger.
- You review the change description.

Done when you checked each changed file against each axis.

## 7. Check the author's claims

Do not trust the description of the change or the report of the author. Check each claim against the code:

- Which tests ran, and did they pass?
- Did the build pass?
- Was the change tested by hand?
- Is there evidence for each change that a user can see, such as a screenshot?
- Is there a before and after comparison, where one is useful?

If step 1 confirmed a working copy with only the change, run the project's test and build commands yourself. A reason from the author does not lower the severity of a finding.

Done when each claim is confirmed, refuted, or marked "not checked" with a reason.

## 8. Check each finding

1. Give each finding its evidence: a file and line, a spec line, or a project rule. Add proof by a run when you can.
2. Check the finding against the callers, the guards, and the tests that reach the changed code. If they rule it out, drop it.
3. Label each defect that already exists on the base as "pre-existing". Keep these apart from the regressions of the change.
4. Give each finding a severity label:

| Label | Meaning | Author action |
| ----- | ------- | ------------- |
| No label | Required change | Fix before the merge. |
| **Critical:** | Blocks the merge | A security hole, data loss, or broken function. Fix before the merge. |
| **Nit:** | Small and optional | Formatting or style. The author can ignore it. |
| **Optional:** or **Consider:** | Suggestion | Worth a thought. Not required. |
| **FYI** | Information only | No action. Context for later. |

Zero findings is a valid result. Do not invent a finding.

Done when each finding has evidence and a label.

## 9. Report

Put the findings in order of impact. Correctness and security come first. Structure problems and missed simplifications come next, then all other findings. Do not hide a real problem under many nits. If there is one structure problem and ten nits, the structure problem is the review.

Before you give the verdict, read [references/red-flags.md](references/red-flags.md).

Use this shape:

```
## Review: <title of the change> at <commit>

Intent: <one sentence>. Spec: <path, or "No spec available">.

### Findings
- **Critical:** <file:line>: <problem>. <why it matters>. <fix>.
- <file:line>: <problem>. <why>. <fix>.
- **Nit:** <file:line>: <problem>.

### Spec check
Missing, Extra, and Misunderstood items, each with its spec line.

### Author's claims
Each claim, with: confirmed, refuted, or not checked (reason).

### Dead code
- <name> in <file>: <reason it is dead>.
Remove these now?

### Declined to judge
- <item>: <why you did not judge it>.

### Cleared
- <risky part of the change>: safe because <the one fact>.

### Verdict
Approve, or Request changes.
```

List dead code, but do not delete it. Ask the user first.

Give "Approve" only when these conditions are true:

- No Critical finding is open.
- Each required finding is fixed, or deferred with a reason that the user accepts.
- The tests pass, and the build passes.

Done when the report names the commit and ends with a verdict, and each finding has a label and evidence.

## Re-review the fixes

Use this section instead of steps 1 to 9 when you get an earlier review and the fixes for its findings.

1. Get the earlier findings and the diff of the fixes. For a fixed point, diff from the commit of the earlier review.
2. For each earlier finding, read the code that it names. Mark the finding `addressed` or `not addressed`, with evidence.
3. Review only the diff of the fixes, along the axes of step 6. Report a new finding only when the fix diff causes it.
4. Do not review code outside the fix diff again. When you see a problem there, list it as FYI.
5. Run the tests and the build.

Report each earlier finding with its mark, then the new findings, then the verdict. Give "Approve" only with the conditions of step 9.

Done when each earlier finding has a mark, and the report ends with a verdict.
