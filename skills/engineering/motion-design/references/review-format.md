# Motion review format

## Flag on sight

Each item is a finding, unless a design document or a comment in the file documents it as a decision:

- A duration, an easing, or a curve outside the motion system of the project, when the project has one.
- A value that does not match the purpose of the site, by the definitions of the motion system.
- Overshoot or bounce, except on a momentum gesture or a rare reward, or where a project rule allows it. Overshoot on a color or an opacity. Overshoot under reduced motion.
- A component that reads the reduced-motion setting itself, instead of the one place that reads it.
- No reduced result, or a jump where the reduced result is a fade.
- A loop with no stop. A decorative loop that runs more than 5 seconds with no pause control.
- A scale from 0.
- Motion that delays a value that the user acts on, such as a countdown, a score, or a hit target.
- A container and its children that both enter.
- Movement on an action that starts from the keyboard.
- A stagger on motion that repeats or that starts from the keyboard. A stagger on an exit.
- Elements that move together with different values, and no documented reason.
- A value that changes on each frame and is read during layout, when the drawing phase can read it.
- A content swap or a size animation inside a row of a long list.
- A value for rare moments on an action that occurs on each input, such as a tap or a toggle.

When the project has no motion system, check the values against the fallback table instead. A value outside the band of its row is a finding.

## Output

Write the findings table, then the cleared sites, then the verdict.

| # | file:line | Site (value) | Problem | Tier | Fix |
| --- | --- | --- | --- | --- | --- |
| 1 | `src/ui/Badge:88` | label swap (reward) | A swap that happens often uses the value for rare moments | Feel | Use the content swap value |

Tiers, most severe first:

1. **Blocker**: breaks a rule of the project, or an accessibility rule.
2. **Correctness**: the wrong state shows, an interruption fails, or reduced motion fails.
3. **Feel**: the wrong value, the wrong choreography, or the wrong frequency.
4. **Cost**: reads on each frame, or layout animation in a long list.
5. **Polish**: a small improvement to timing or structure.

The "Fix" column names a value of the motion system, a choreography change, or an API. It never names a raw number, unless the project has no motion system.

**Cleared**: one line for each site with no finding: `file:line (value): purpose, frequency`.

**Rejected**: a review of a screen or of many components lists each place where it refused motion, with the reason. A review that adds motion everywhere is wrong.

**Verdict**: `Block` when a Blocker or a Correctness finding exists. Otherwise `Approve`.
