---
name: grill
description: Interview the user one question at a time to stress-test a plan, design, or idea until you share the same understanding, then confirm it in a short restate. Use when the user says "grill me", "grill this", "stress-test my plan", "poke holes in this", or "interview me".
license: MIT
---

# Grill

Question the user until you both picture the same plan. Bring every decision the plan rests on into the open, let the user make it, and leave nothing to silent assumption.

## Before the first question

Read what the user pointed at and the code or material it touches. Do not ask anything the repo, the conversation, or an earlier answer already settles, and do not reopen a choice the user has made.

Grilling needs someone answering. In a non-interactive run (CI, a scheduled job, a loop), list the open questions as blockers and stop.

## Pick the next question

Keep the plan in mind as a tree of decisions, where each one unlocks the decisions that depend on it. The frontier is every open decision whose prerequisites are already settled. From the frontier, ask about the one whose answer would change the plan the most.

Ask only when the answer changes what gets built. For anything else, make the call, state it in one line with your reason, and move on. The user can overrule it.

## One question per turn

Ask a single question, then wait for the answer:

```
**Q<n>: <short title>**

<The question, with the context needed to answer it. When the options can be named, sketch each one and what it costs.>

Recommended: <your pick and why>
```

Phrase it so that answering "yes" means taking your pick. If your agent has a structured question tool, you may use it, as long as the user can still reply in their own words.

## Facts are yours, decisions are theirs

When a question hinges on a fact (how the code behaves, what a tool supports, what a file contains), send a subagent with a fresh context to find it. If your agent has no subagents, look it up yourself. Never make the user look up something you can. Put a decision to the user only once the facts under it are known.

## Listen for "should want"

Some answers sound like best practice rather than a preference: "scalable", "clean", "the standard way", "I should probably...". When you hear one, ask: "Leaving aside what you would have to defend to others, what do you actually want here?"

## Finish

Stop asking when the frontier is empty, when you could predict the user's next three answers, or when the user tells you to wrap up. Then play the plan back, using the user's own words where you can:

- **Outcome:** what will exist when this is done
- **Why:** the reason it matters now
- **Success:** how you will know it worked
- **Constraints:** the limits it must respect
- **Decisions:** one line for each choice the user made
- **Assumed (your call):** every decision still open, with the call you made for it
- **Out of scope:** what this deliberately leaves out

Ask the user to confirm with an explicit yes. "Sounds good", "whatever you think" and silence are not a yes: ask what they would change, fold it in, and play it back again.

Once they say yes, do not start on the plan. Stop, and close with one line naming a sensible next step, such as writing a spec or a plan.
