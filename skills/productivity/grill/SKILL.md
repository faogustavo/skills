---
name: grill
description: Interview the user one question at a time to stress-test a plan, design, or idea. End with a short restate of the shared plan that the user confirms. Use when the user says "grill me", "grill this", "stress-test my plan", "poke holes in this", or "interview me".
license: MIT
---

# Grill

Ask the user questions until you both see the same plan. Find each decision that the plan needs. Show each decision to the user, and let the user make it. Do not leave a silent assumption.

## Before the first question

Read the material that the user names, and the code or files that it affects. Do not ask a question that the repo, the conversation, or an earlier answer settles. Do not ask again about a decision that the user made.

This skill needs a person who answers. In a run that cannot ask a question (CI, a scheduled job, a loop), list the open questions as blockers. Then stop.

## Pick the next question

Treat the plan as a tree of decisions. Each decision opens the decisions that need it. The frontier is the set of open decisions whose prerequisites are settled. From the frontier, ask about the decision that changes the plan most.

Ask only when the answer changes what you build. For all other points, make the decision yourself. State it in one line with your reason. Then continue. The user can change it.

## One question per turn

Ask one question. Then wait for the answer:

```
**Q<n>: <short title>**

<The question, with the context the user needs to answer it. When you can name the options, describe each one and its cost.>

Recommended: <your decision and the reason>
```

Write the question so that the answer "yes" accepts your decision.

Write each question, and the confirmation at the end, as text in your message. Do not use a structured question tool, even when your agent has one. Text lets the user discuss the question before the answer.

## Facts are yours, decisions are theirs

Some questions depend on a fact: how the code works, what a tool can do, or what a file contains. To find the fact, send a subagent with a new context. If your agent has no subagents, find the fact yourself. Do not ask the user for a fact that you can find. Ask the user for a decision only after you know the facts under it.

## Listen for "should want"

Some answers sound like general best practice, not like a preference. Examples: "scalable", "clean", "the standard way", "I should probably...". When you hear one, ask: "Leaving aside what you would have to defend to others, what do you actually want here?"

## Finish

Stop when one of these conditions is true:

- The frontier is empty.
- You can predict the next three answers of the user.
- The user tells you to stop.

Then restate the plan to the user. Use the words of the user when you can:

- **Outcome:** what exists when the work is done
- **Why:** why it is important now
- **Success:** how you will know that it worked
- **Constraints:** the limits that the work must obey
- **Decisions:** one line for each decision that the user made
- **Assumed (your call):** each open decision, with the default that you used for it
- **Out of scope:** what the work does not include, on purpose

Ask the user to confirm with an explicit yes. "Sounds good", "whatever you think", and no answer are not a yes. Ask what the user wants to change. Put the change in the plan. Then restate the plan.

After the yes, do not start the work. End with one line that names the next step, such as writing a spec or a plan.
