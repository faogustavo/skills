---
name: dev-workflow
description: Find or set the dev workflow settings of a project, the work folder and parallel work. Give the layout of the spike, spec, and ticket files. Use when another skill needs the work folder. Also use when the user says "configure the dev workflow", "set the work folder", or "turn parallel work on or off".
license: MIT
metadata:
  internal: "true"
---

# Dev workflow

The skills `to-spike`, `to-spec`, `to-tickets`, `implement`, and `do-ship` keep their files in one work folder. This skill finds the settings of the project. When a setting is missing, it asks the user one time and records the answer.

Do not stop the work because a setting is missing. Ask, record, and continue.

Load each skill in your skill list that extends `dev-workflow` and matches the stack of the project.

## 1. Find the work folder

Look for the setting in this order. Use the first one that you find:

1. The `## Dev workflow` section in `AGENTS.md` or `CLAUDE.md` of the project.
2. A memory note for this project, if your agent has a memory.
3. None: ask the user one time.

When you ask the user:

- Search the project for a folder that holds specs or plans, such as `docs/specs/`. Offer it first.
- Offer `.scratch/` as the next option.
- Ask if the user wants to save the choice in the dev workflow section.

Record the answer:

- The user asks to save: add the section to the instructions file that your agent reads in each session, such as `AGENTS.md` or `CLAUDE.md`. When no such file exists, ask the user which file to create.
- The user does not ask to save: do not edit a project file. Save a memory note, if your agent has a memory.

When the section and a memory note have different values, use the section.

When the work folder is `.scratch/` and git does not ignore it, tell the user one time. Do not edit `.gitignore`.

The section has this format:

```
## Dev workflow

- Work folder: docs/specs/
- Parallel: off. Reason: one build uses about 6 GB of memory.
```

Done when you know the work folder.

## 2. Decide on parallel work

Do this step only when a skill asks for it.

When your agent cannot start subagents, parallel work is off. Do not ask the user.

Find the `Parallel:` setting in the order of step 1. When it exists, use it.

When it is missing, check these signals:

- The build tool and the size of the project. Some builds start a large runtime or compile many modules.
- The time of one build, or of one focused test run.
- The free memory and the number of CPU cores. Use a shell command.

Each parallel worker builds the project in its own worktree. Estimate the memory of that many builds at the same time. Propose on or off, with a reason in one line. Ask the user. Record the answer with the rules of step 1. When the section exists, add the `Parallel:` line to it.

Get the worker limit from the instructions of the user. When the instructions give no limit, use 2. Do not record the worker limit.

Done when parallel work is on or off, and you know the worker limit.

## 3. Use the layout

Read [references/layout.md](references/layout.md) when you create, read, or change a file in the work folder.

Done when each file that you write has the format of the layout.

## 4. Use the language of the project

Search the project for a glossary and a folder of decision records, such as `GLOSSARY.md` and `docs/adr/`.

- Read the glossary. Use its terms in each file that you write.
- Read the titles of the decision records. Read each record that the work touches.
- When the work conflicts with a decision record, tell the user. Do not change the record.
- Do not create a glossary or a decision record.

Done when you read the glossary and the records that the work touches, or you know that the project has none.
