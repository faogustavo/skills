---
name: to-spike
description: Chart and answer the open questions that block a spec, with research, prototypes, measurements, and decisions. Use when a feature has too many unknowns for a spec. Also use when the user says "spike", "investigate first", or "what do we need to find out". Not for a feature that is ready for a spec.
license: MIT
metadata:
  internal: "true"
  requires: "dev-workflow grill"
---

# To spike

A spike answers the questions that block a spec. It does not build the feature. Its decisions go into one or more specs.

Load the `dev-workflow` skill to find the work folder and the file formats.

Only the main agent writes the spike files. A subagent returns its answer to the main agent.

## 1. Find or start the spike

- When the user names a spike, read its `spike.md` and its question files. If it has no question file, go to step 2. Otherwise, go to step 3.
- When the work folder has an open spike for the same goal, ask the user whether to continue it.
- Otherwise, create `<work folder>/<spike-slug>/spike.md`. Make the slug from the goal, in two to four words. Write the goal in one sentence.

Done when `spike.md` exists and has a goal.

## 2. Chart the questions

Load the `grill` skill to find the gaps with the user. Give it the goal of the spike. List all the gaps before you answer one of them.

Write one question file for each gap, and add it to the "Questions" list of `spike.md`. Give each question one of these kinds:

- research: find facts, options, or earlier work.
- prototype: build a throwaway sample to see if an approach works.
- measure: get a number, such as a time, a size, or a memory use.
- decide: a choice that only the user makes.

Set `Blocked by:` when a question needs the answer of another question. A decide question often needs a research question first.

When the user makes a choice during the grill, write it as a decide question with the status `done`. Add the choice to "Decisions".

Write each gap that this spike does not answer in "Out of scope", with the reason.

When the grill finds no gap, the feature is ready for a spec. If this run created the spike folder, remove it. Tell the user to use `to-spec`.

Done when the grill ends with the yes of the user, and each gap has a question file or a line in "Out of scope".

## 3. Answer the questions

Do step 2 of `dev-workflow` to get the parallel setting and the worker limit.

Take each open question that has no open blocker. Set its status to `in-progress` when you start it.

For a research, prototype, or measure question:

- Send it to a subagent, if available. Do not run more subagents at the same time than the worker limit.
- Run a question that builds the project in parallel only when the parallel setting is on. Otherwise, run these questions one at a time.
- Give the subagent the path of the question file and the goal of the spike.
- Tell the subagent to return the options, the evidence, and the trade-offs. Tell it not to decide.
- Tell the subagent not to start a subagent.
- Without subagents, answer the questions yourself, one at a time.

For a prototype:

- When the prototype runs alone, put it in `<spike folder>/prototypes/<question-slug>/`.
- When the prototype needs the build of the project, use a git worktree with no branch: `git worktree add --detach <path> <base>`.
- When the prototype needs another prototype, apply the patch of that prototype first.
- Before you remove the worktree, save its diff with the new files: `git -C <path> add -N . && git -C <path> diff > <spike folder>/prototypes/<question-slug>/<question-slug>.patch`.
- Do not merge a prototype. Write the path of its folder or its patch in the answer.

For a decide question, ask the user. Give the options and the evidence from the questions that it needs. Record the choice and the reason.

After each answer:

1. Write the answer in the question file. Set its status to `done`.
2. For a decide question, add a line to "Decisions" in `spike.md`, with the evidence.
3. When the answer shows a new gap, add a question file.
4. When the answer makes another question unnecessary, set that question to `done` and write the reason.
5. Do step 4 of `dev-workflow` to commit the question files, `spike.md`, and the prototype folder.

When a question cannot get an answer, set it to `blocked` and write the reason. Examples: it needs access that you do not have, or a person outside the session.

When your context gets large, stop. Tell the user the next open question. A new session continues with this skill.

Done when each question is `done` or `blocked`, or you stopped and named the next question.

## 4. Hand off

When no question is `open` or `in-progress`:

1. Give the user each `blocked` question. Ask whether the spec can start without its answer.
2. Set the status of the spike to `done`. Commit `spike.md` with step 4 of `dev-workflow`.
3. Give the user the decisions and the main facts that the answers found.
4. Tell the user that the next step is `to-spec` with this spike.

Done when the spike is `done` and the user has the decisions.
