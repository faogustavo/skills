# Disagreements and review speed

Read this file when the author disputes a finding, or when you review for a team.

## Settle a disagreement

Use this order:

1. Technical facts and data come before opinions and preferences.
2. The style guide of the project decides questions of style.
3. Judge a design by engineering principles, not by personal preference.
4. Consistency with the codebase is acceptable if it does not make the health of the code worse.

Do not accept "I will clean it up later". Cleanup that waits usually does not happen. Require the cleanup before the merge, except in a real emergency. Some problems around the change cannot be fixed in this change. For each one, ask the author to file an issue and own it.

When the author has full context and still disagrees, accept the decision of the author. Write about the code, not about the person.

## Review speed

A slow review blocks the whole team. The cost to stop your work for a review is lower than the cost of the wait for the others.

- Answer within one working day. That is the maximum, not the target.
- Answer soon after a request arrives, unless you are in the middle of focused work. A typical change can finish several review rounds in one day.
- Give fast answers to each round. Quick feedback helps even when the change needs more rounds.
- For a very large change, ask the author to split it. Do not review it as one piece.
