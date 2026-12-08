---
name: to-tickets
description: Split an approved spec into vertical-slice tickets, with blockers, test levels, and the shared technical decisions. Use after `to-spec`, when a spec has the status approved. Also use when the user says "to tickets", "break this into tickets", or "plan the tickets". Not for product scope, which goes in `to-spec`.
license: MIT
metadata:
  internal: "true"
  requires: "dev-workflow"
---

# To tickets

A ticket is one vertical slice. It is a thin path through each layer that a user or a caller can see and test. Do not split the work by layer, such as all the storage first and all the screens last.

Load the `dev-workflow` skill to find the work folder and the ticket format.

## 1. Read the spec

Read `spec.md` of the feature. When its status is not `approved`, tell the user that the next step is `to-spec`, and stop.

Read the code that the spec touches: the modules, the tests, and the conventions of the project.

Find the commands of the project in its build files, its CI configuration, and its docs. Find the focused command and the commands for each test level, the build, and the lint. Write `none` for a command that the project does not have.

When the feature already has a `tickets/` folder, read it. Add tickets only for the user stories that no ticket covers. Do not renumber a ticket.

Done when you know each user story, the code that it touches, and the commands of the project.

## 2. Make the technical decisions

For each user story, decide how to build it: the modules, the interfaces, the data shapes, and the test seams.

- When a decision has two real options with different costs, ask the user.
- When a decision needs research or a prototype, tell the user that the next step is `to-spike`.
- Otherwise, decide and give the reason in one line.

Done when each user story has a way to build it.

## 3. Cut the tickets

Obey these rules:

- Make the first ticket the thinnest path from end to end. The next tickets add to it.
- Split a ticket that changes more than 5 files.
- Give each ticket three or fewer acceptance criteria. Write each criterion so that a test can check it.
- Choose the fastest test level that can show the behavior.
- Set `Blocked by:` only for a real dependency. Each blocker that you remove allows more parallel work.
- Make sure that the blockers have no cycle.
- List the files that the ticket will probably change.
- Set `Door: one-way` when a revert of the ticket does not undo its change. Examples: a data migration, a removed public interface, or a sent message.

Each user story is in one or more tickets. Each ticket names its user story in "Behavior".

Then sort the decisions from step 2:

- A decision that two or more tickets use is a shared decision. It goes in `tickets/README.md`.
- A decision that only one ticket uses goes in the "Technical notes" of that ticket.

Done when the tickets cover each user story, obey each rule, and each decision has its place.

## 4. Get approval

Before you write the files, show the user the list. For each ticket, give the number, the title, the blockers, the test level, the door, and the behavior in one line. Also show the shared decisions.

Wait for the answer. Change the list with the answers of the user.

Done when the user approves the list.

## 5. Write the files

Write `tickets/README.md` with the commands, the order, the blockers, and the shared decisions. Write one file for each ticket, with each section of the format. Set each status to `open`. Set `Source:` only for a ticket that maps to a child item of the external work. Otherwise, write `none`.

Tell the user that the next step is `implement` with the tickets folder.

Done when each ticket has a file, and `tickets/README.md` lists each ticket.
