# Layout of the work folder

Read this file when you create, read, or change a file in the work folder.

## Folders

Each effort has its own folder. An effort is one spike or one feature.

```
<work folder>/
  <spike-slug>/
    spike.md
    questions/01-<slug>.md
    prototypes/<question-slug>/
  <feature-slug>/
    spec.md
    tickets/README.md
    tickets/01-<slug>.md
```

- Write each slug in lowercase letters, digits, and hyphens.
- Number the question files and the ticket files with two digits, in the order that you create them.
- Do not rename or renumber a file after another file links to it.

## Branches

- A parallel worker builds a ticket on the branch `ticket/<NN-slug>`, such as `ticket/03-login-form`.
- A prototype that needs the build of the project uses the branch `spike/<question-slug>`.

## Status values

Each question, ticket, spike, and spec has a `Status:` line under its title.

| File | Values |
| --- | --- |
| Question, ticket | open, in-progress, done, blocked |
| Spike | open, done |
| Spec | draft, approved, done |

Only the agent that works on a file changes its status. Set a spec to `approved` only after the user approves it. When you set `blocked`, add the reason on the next line.

## spike.md

```
# Spike: <title>

Status: open
Goal: <the gap that blocks a spec, in one sentence>
Specs: <path of each spec that uses this spike, relative to the work folder, or none>

## Questions

- [01-<slug>](questions/01-<slug>.md): <the question in one line>

## Decisions

- <the decision>. Question: 01. Evidence: <one line or a link>

## Out of scope

- <a gap that this spike does not answer, and the reason>
```

## Question file

```
# <the question>

Status: open
Kind: research
Blocked by: none

## Context

<why the spec needs the answer>

## Answer

<the options, with evidence and trade-offs for each option>
```

The kind is research, prototype, measure, or decide. Only the user answers a decide question. For the other kinds, give the options and do not decide. `Blocked by:` is `none`, or the numbers of other questions, such as `02, 03`.

## spec.md

```
# Spec: <title>

Status: draft
Source: none
Spikes: <path of each spike, relative to the work folder, or none>

## Goal

## User stories

- As a <role>, I want <capability>, so that <benefit>.

## Success criteria

## In scope

## Out of scope

## Constraints

## Open questions
```

## tickets/README.md

```
# Tickets: <feature>

Spec: ../spec.md

## Commands

- Focused: <the command that runs one test or one test file>
- Unit: <command, or none>
- Integration: <command, or none>
- End-to-end: <command, or none>
- Build: <command, or none>
- Lint: <command, or none>

## Order

| Ticket | Blocked by |
| --- | --- |
| [01-<slug>](01-<slug>.md) | none |
| [02-<slug>](02-<slug>.md) | 01 |

## Shared decisions

- <a technical decision that two or more tickets use>. Tickets: 01, 03
```

## Ticket file

```
# 01: <title>

Status: open
Source: none
Blocked by: none
Door: two-way
Test level: unit
Files: <paths that the ticket will probably change>

## Behavior

<what the user or the caller sees when the ticket is done>

## Acceptance criteria

- [ ] <criterion>

## Technical notes

<decisions that only this ticket uses>

## Review notes

<minor findings from the review>
```

- Give a ticket three or fewer acceptance criteria.
- The test level is unit, integration, or end-to-end.
- The door is `two-way` or `one-way`. A one-way ticket makes a change that a revert does not undo, such as a data migration.
- `Files:` lets two parallel workers avoid the same files. Keep it current.

## Source line

A spec or a ticket can come from an item in an external tracker. Its `Source:` line holds the URL or the ID of that item. Otherwise, the value is `none`.

- A spec from an external item always has a `Source:` value.
- A ticket has its own `Source:` value only when it maps to a child item of the external work.
- Do not invent a URL or an ID. Copy it from the item or from the user.
