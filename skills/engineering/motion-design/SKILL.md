---
name: motion-design
description: Write or review UI animation and motion. Decide whether a change moves, which timing it uses, how elements move together, and what reduced motion shows. Use when the user adds or changes an animation, a transition, a stagger, or a loop, when motion looks odd, jerky, or busy, or when a review covers motion code.
license: MIT
---

# Motion design

The motion system of the project holds the numbers: durations, easings, and the result under reduced motion. You hold the judgment: whether a thing moves, which value it uses, and how many things move together. Most motion that looks odd has a judgment problem, not a curve problem.

## 1. Find the motion system

Search the project for its motion values. Look for duration and easing tokens, theme constants, animation helpers, and a design document about motion. Read the design document when it exists.

- When the project defines motion values, they are the law. Use them for each value that you write and for each check that you make. Do not recommend other values. Do not override a value of the project.
- When the project defines no motion values, record "none". Step 4 then uses the fallback values.
- When the project defines only some kinds, such as durations but no easings, record "none" for each missing kind. Step 4 treats each missing kind as "none".

Load each skill in your skill list that extends `motion-design` and matches the stack of the project.

Done when you can name the motion system of the project, or you recorded "none".

## 2. Choose the mode

- **Write**: you add or change motion. Do steps 3 to 8.
- **Review**: you audit motion that exists, in a diff or in a part of the app. Do steps 9 to 13.
- **Odd motion**: the motion looks wrong and you do not know the cause. Read [references/diagnosis.md](references/diagnosis.md) and do its loop.

Done when you know the mode.

## Write

### 3. Gate the motion

Name the purpose of the motion in one clause. Use one of these purposes:

- **Feedback**: the app confirms an input.
- **Orientation**: the user sees where a thing comes from or goes to.
- **Continuity**: the user can follow one element through a change.
- **State change**: the user sees that a value or a mode changed.
- **Reward**: the app marks a rare success.

Then name the frequency: each input, many times in a session, a few times in a session, or rare. Motion that the user sees many times must be small and short.

Ship no motion when it has no purpose. An action that starts from the keyboard gets no movement.

Done when the purpose and the frequency are named, or you decided that the change gets no motion.

### 4. Pick the values

Give each moving element one value from the motion system of the project. An enter and exit pair for the same purpose counts as one value.

When the project has no motion values, or has no values of a kind that the change needs:

1. Read [references/fallback-values.md](references/fallback-values.md).
2. Propose tokens to the user for only the purposes that the change uses. Use the format in that file.
3. Ask the user. When the user agrees, add the tokens to the project and use them.
4. When the user does not agree, use the default values of the table. Add a note at each value that names its row in the table.

When no value of the project fits the purpose, stop. Ask the user before you add a value to the motion system.

Done when each moving element has exactly one value.

### 5. Plan the choreography

Skip this step when only one element moves. Otherwise, read [references/choreography.md](references/choreography.md) and do its method.

Done when only one element moves, or the timeline table and the list of elements that do not move exist.

### 6. Write the code

Use the companion skill for the stack to choose the API. Without a companion, use the smallest animation API of the stack that does the job.

- Take each duration and easing from the motion system. Do not write a raw number for a value that the motion system holds.
- Read a value that changes on each frame in the drawing phase, when the stack lets you. Then a frame does not rebuild the layout.
- Start a scale from 0.9 or more, never from 0.
- An interrupted animation starts from the value that is visible now, and goes to the latest target.
- Show the real value of a countdown, a drag, or a score on each frame. Motion can mark the value. It must not delay the value.

Done when the code takes each value from the motion system or from the agreed fallback values.

### 7. Handle reduced motion

Read [references/reduced-motion.md](references/reduced-motion.md). Name the result of each moving element under reduced motion. Read the setting of the operating system in one place. Give the result to the components. A component does not read the setting itself.

Done when each element has a reduced result, and no element jumps where a fade is due.

### 8. Check the result

1. Write a test that stops the animation clock and checks the start, the midpoint, and the end. Run it with full motion and with reduced motion.
2. When the motion can be interrupted, test an interruption at the midpoint.
3. Run the build, the tests, and the lint commands of the project.
4. Watch the motion in the running app. Slow the animations, or record the screen, when the motion is shorter than 250 ms. A screenshot every 200 ms cannot show it.

Done when the tests and the project commands pass, and the motion matches the plan of step 5.

## Review

### 9. Find each motion site

Search the scope for each place that animates. The companion skill gives the search patterns for its stack. Without a companion, search for the animation calls, the transition helpers, and the duration and easing values of the stack.

Done when each motion site is a row in your list.

### 10. Classify each site

For each site, record:

- the value that it uses, or "none"
- the purpose, with the words of step 3
- the frequency, with the words of step 3

Done when no row has an empty cell.

### 11. Flag each site

Check each site against the symptom table in [references/diagnosis.md](references/diagnosis.md) and the list in [references/review-format.md](references/review-format.md). Check values against the motion system of the project. Use the fallback values only when the project has none.

Before you flag a site, read the design document and the comments of the file. A documented decision stays settled.

Done when each site is flagged or cleared.

### 12. Vet each finding

Open each finding at its file and line. Confirm the problem in the code. Remove each finding that the code does not support.

Done when no finding rests on a guess.

### 13. Report

Use the format in [references/review-format.md](references/review-format.md). Order the fixes:

1. Delete the motion.
2. Make the motion smaller.
3. Change the value.
4. Fix the choreography.
5. Fix the API.
6. Polish.

Done when each site has a finding or a "Cleared" line, and the report ends with a verdict.
