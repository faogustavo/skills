# Workflow skills come from mattpocock/skills

We use the workflow skills of [mattpocock/skills](https://github.com/mattpocock/skills) and do not ship our own. His chain is `wayfinder`, `to-spec`, `to-tickets`, `implement`, and `implement-spec`, with `research`, `domain-modeling`, and `prototype`. Only `prototype` has web or TypeScript content, and the chain works well for us in daily use.

This repo ships the skills that his chain calls by name, when ours fit our stacks better:

- `tdd`, a promoted skill. His `implement` calls `tdd`. His `tdd` has TypeScript examples. Ours names no stack, and companions add the stack material.
- `code-review` and `grilling`, two shims in the `matt-shims` bucket.

## Shims

A shim is a skill that takes the exact name that his chain calls and only loads our skill. `code-review` loads `do-code-review`, and `grilling` loads `grill`. A shim keeps that name even when an agent has a built-in command with the same name. This is the only exception to the name rule in `CLAUDE.md`, and it applies only in `matt-shims/`.

The shims ship as their own plugin entry in `marketplace.json`, so `npx skills` shows them as a separate group. A user who does not use his chain skips the group.

## Install with npx skills only

The shims and `tdd` replace his skills only when an agent finds them by their bare name. We tested this in Claude Code:

- A user skill or a project skill wins over a built-in command and over a plugin skill with the same name.
- A plugin skill gets the prefix `<plugin>:`. A bare call for its name then reaches the built-in command, or the agent picks one of two plugin skills at random.

`npx skills` installs plain skill folders with no prefix, so it works. The plugin routes do not. Each name must also exist only one time, so a user does not install his `tdd`, `code-review`, or `grilling`.

## Open item

His `prototype` skill builds web prototypes: an HTML demo file and `.tsx` route variants. Only `wayfinder` calls it. We use his skill until it fails. We write a `prototype` shim in our stacks when a run of `wayfinder` gives a project that is not a web project a web prototype. We have not seen that failure yet.

## Considered options

- **Our own dev cycle**: `dev-workflow`, `to-spike`, `to-spec`, `to-tickets`, `implement`, and `do-ship`, with `do-debug`. Dropped: in a trial run, 5 tickets took about 8 hours and a full weekly usage limit. Most of the cost came from our own rules, such as a full test suite for each ticket and acceptance criteria that required whole suites. We also removed rules during the trial (a `Files:` line and a `## Commands` section) that his chain never had. Git keeps the old skills and the old ADR 0004.
- **A separate plugin for each bucket.** Dropped: the plugin prefix breaks the bare names, so the split does not help the shims. One extra entry for `matt-shims` gives the separate group in `npx skills`.
- **A `prototype` shim now.** Deferred: we add a skill only after a failure that we saw. See "Open item".
