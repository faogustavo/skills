---
name: to-spec
description: Write a product spec for a feature, with a goal, user stories, success criteria, scope, and constraints. Use when the user wants to turn an idea, a conversation, a finished spike, or an issue from a tracker into a spec. Also use when the user says "write a spec", "to spec", or "spec this out". Not for technical design, which goes in the tickets.
license: MIT
metadata:
  internal: "true"
  requires: "dev-workflow grill"
---

# To spec

A spec states what to build and why. It is a product document. It does not state how to build the feature.

Load the `dev-workflow` skill to find the work folder and the spec format.

## 1. Gather the input

Read these sources:

- The conversation.
- Each spike that the user names: its decisions and the answers of its questions.
- Each external item that the user gives, such as a link, an ID, or pasted text from a tracker. Read it with a tool of your agent for that tracker, if available. Otherwise, ask the user to paste the text.
- The code and the docs that the feature touches. Use them to keep the scope real.

When the user names no spike, list the spike folders in the work folder. Read each spike whose goal matches the feature. When one of them is still open, tell the user. Ask whether the user wants to finish the spike first.

When the feature already has a `spec.md`, read it. Edit that file in the next steps. Do not make a second spec. To find the feature of an external item, search the `Source:` lines in the work folder.

Done when you know what each source gives the spec.

## 2. Fill the gaps

List what the spec needs and the sources do not give. Examples: the users, the goal, the stopping point, and the scope.

For an external item, map its stories and its criteria to the sections of the spec. Check its claims against the code. Give the user each claim that the code does not support.

Load the `grill` skill to ask the user about each gap. Do not ask about a point that a spike, an external item, or the conversation answers.

When a gap needs research or a prototype, propose a spike. Do not guess.

Done when the grill ends with the yes of the user, or the user chose a spike.

## 3. Write the spec

Create `<work folder>/<feature-slug>/spec.md` with the format of `dev-workflow`. Make the slug from the goal, in two to four words. Set the status to `draft`.

- **Goal**: the problem and the outcome, in two or three sentences.
- **User stories**: one story for each capability.
- **Success criteria**: the checks that show that the feature works, and the stopping point.
- **In scope** and **Out of scope**: give a reason for each item that is out of scope.
- **Constraints**: only the technical requirements that the product needs, such as "works offline" or "uses the existing login". Other technical decisions go in the tickets.
- **Open questions**: each point that is still open.

Write each criterion so that a person or a test can check it. "Fast" is not a criterion. "The list shows in less than 1 second" is a criterion.

Link each spike in the `Spikes:` line. Add the path of the spec to the `Specs:` line of each spike. Write the URL or the ID of the external item in the `Source:` line. When pasted text has no URL or ID, ask the user for one. When the user has none, write `none`.

Done when `spec.md` has each section of the format.

## 4. Get approval

Show the spec to the user. Wait for the answer.

- When the user asks for changes, edit the spec and show it again.
- When "Open questions" is not empty, answer each question with the user first. A question that needs research becomes a spike.

Set the status to `approved` only after the user approves the spec. Do step 4 of `dev-workflow` to commit `spec.md` and each `spike.md` whose `Specs:` line you changed. Tell the user that the next step is `to-tickets`.

Done when the spec is `approved` and has no open question, or the user chose a spike.
