# Choreography

Use this method when more than one element moves. Fewer moving parts help more than better timing on each part. Cut first. Then plan what is left.

## Method

1. **Cast** each element in one of these parts:
   - **Lead**: the one movement that the eye follows.
   - **Support**: moves because the lead moves, such as a label, a shadow, or a counter.
   - **Decoration**: moves only for style. Keep it only when the purpose of step 3 of the skill allows it.
   - **Static**: does not move. Most elements are static.
2. **Relate** each support element to the lead:
   - **Together**: the same start and the same value.
   - **Overlap**: starts before the lead stops.
   - **Sequence**: starts after the lead stops.
   - **Carry**: starts from the end state of the lead.
3. **Assign** one value from the motion system to each element. Elements in a Together relation share the value.
4. **Write the timeline table**, then the list of elements that do not move.

The method is done when each element has a part, a relation, and a value, and the checks below pass.

## Offsets

Count each start offset in stagger steps. Take the step from the motion system of the project. Under reduced motion, the step is 0, so the group appears together.

Do not put a fixed delay number in an animation call. A delay comes from the step value.

## Timeline table

The start of each row is an offset from the lead, in steps. The duration comes from the value of the row, so the table holds no milliseconds.

A dialog opens. The scrim and the panel are siblings, so each one enters one time:

| Element | Part | Value | Start | Relation |
| --- | --- | --- | --- | --- |
| Panel | Lead | overlay | t0 | none |
| Scrim | Support | overlay | t0 | Together |

A list on the screen shows new rows. The container does not enter again, so its children can stagger:

| Element | Part | Value | Start | Relation |
| --- | --- | --- | --- | --- |
| Row 1 | Lead | stagger item | t0 | none |
| Row 2 | Support | stagger item | t0 + 1 step | Overlap |
| Row 3 | Support | stagger item | t0 + 2 steps | Overlap |

Under the table, add **What does not move**: each element that stays still, and the reason.

## Rules

- **One entrance for each container.** The container enters, or its children stagger in. Never both.
- **One lead.** At most 2 or 3 elements move at the same time. Offset the starts. Do not start everything together.
- **Elements that move together share a value.** They differ only in their start. A split is correct only when the full-motion duration and easing are the same, and only the reduced result differs. The code must document the split.
- **Exits mirror entrances.** An exit uses the value of its entrance or a shorter one. Exits run together, with no stagger.
- **Stagger is for ordered reveals.** Do not stagger motion that repeats, or that starts from the keyboard. Keep the total stagger inside the limit of the motion system.
- **Frequency sets the size.** An action on each input gets a small value or no motion. A large value is for rare moments.

## Checks

- More than 3 rows start before the lead stops: cut rows until at most 3 remain.
- Two rows have different values and the same start: they look unrelated. Use one value, or offset one start.
- A container and its children both enter: remove one entrance.
- An exit has a stagger, or a longer value than its entrance: run the exits together, with a value no longer than the entrance.

## Reduced motion

Remove the choreography. A shorter choreography is not enough. Drop the offsets and the movement. Keep the opacity change. The group fades in together.
