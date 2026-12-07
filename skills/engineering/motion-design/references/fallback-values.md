# Fallback values

Use this file only when the project defines no motion values. When the project defines motion values, use them, and do not compare them with this file.

## Conditions

Some rows change with a condition. Find the condition in the project before you pick a value.

- **Touch**: the main input is a finger, as in most phone and tablet apps.
- **Pointer**: the main input is a mouse or a trackpad, as in most desktop apps. When the same code serves both inputs, use the pointer values.
- **Frequent screen**: a screen that the user sees in each session.
- **Rare screen**: onboarding, a first run, or a state that shows one time.
- **Leaves the screen**: the element moves out past the edge of the screen, such as a sheet or a page.
- **Closes in place**: the element goes away where the user looks, such as a menu, a tooltip, or a dialog.

## Easings

| Name | Control points | Use |
| --- | --- | --- |
| ease-out | `(0, 0, 0.2, 1)` | An element enters, or a color changes. |
| ease-in | `(0.4, 0, 1, 1)` | An element leaves the screen. |
| ease-in-out | `(0.4, 0, 0.2, 1)` | An element moves or changes size on the screen. |
| strong ease-out | `(0.05, 0.7, 0.1, 1)` | An overlay enters. |
| linear | `(0, 0, 1, 1)` | An opacity crossfade, a spinner, or a progress bar. |

The control points are the two inner points of a cubic Bezier curve, the same four numbers in each stack.

For an exit, use ease-in when the element leaves the screen. Use a short ease-out when it closes in place.

## Table

Use the default of the row, for the condition that applies. Do not pick another value inside the band. The band is the limit for a review. A value outside the band is a finding.

| # | Purpose | Default | Band | Easing | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | Press or tap | 100 ms. The release is not slower than the press. | 70-160 ms | ease-out | Change the color, or scale to 0.95-0.98. Never delay the action. |
| 2 | Hover and focus | Hover 100 ms. Focus 0 ms. | 0-150 ms | ease-out | Hover motion only on a pointer device. |
| 3 | Selection or toggle | 150 ms. A moving indicator, such as a tab underline, 200 ms. | 100-200 ms | ease-in-out for the movement, ease-out for the color | A color or an opacity never overshoots. Under reduced motion, a moving indicator fades in at its new place in 150 ms. |
| 4 | Content swap or crossfade | 200 ms. The old content leaves in 100 ms. | 150-250 ms | ease-in-out, or linear for opacity only | The container stays. Only its content changes. |
| 5 | Small element enters or exits, such as a tooltip, a menu, or a toast | Pointer: in 150 ms, out 100 ms. Touch: in 200 ms, out 150 ms. | In 150-250 ms, out 100-200 ms | In: ease-out. Out: the exit rule. | Scale from the trigger, from 0.95. |
| 6 | Overlay, such as a dialog or a sheet | Dialog: in 250 ms, out 200 ms. Sheet from an edge, pointer: in 300 ms, out 200 ms. Sheet from an edge, touch: in 350 ms, out 250 ms. | In 250-400 ms, out 150-300 ms | In: strong ease-out. Out: the exit rule. | The scrim fades with the surface and uses the same value. |
| 7 | Screen navigation | Pointer 300 ms. Touch 350 ms. | 300-500 ms | ease-in-out | Navigation between sibling screens uses row 4. The direction follows forward and back. |
| 8 | Stagger between items | Frequent screen: 40 ms a step, 300 ms total at most. Rare screen: 80 ms a step, 500 ms total at most. | Step 20-80 ms | The easing of the items | Stagger only the first 6-8 items. The rest appear with the last staggered item. |
| 9 | Reward, rare | 500 ms | 400-600 ms | ease-out. An overshoot of 10% or less is allowed. | Never blocks input. |
| 10 | Loop | No default | None | linear for a spinner, ease-in-out for a pulse | Use the progress indicator of the platform when it has one. Stop a decorative loop after 5 seconds, or give it a pause control. |
| 11 | Reduced motion | The reduced-motion reference of this skill gives the results | None | linear | |

Total stagger is `(number of staggered items - 1) * step`.

## Rules

- **Frequency limits size.** Motion that the user sees many times gets the shortest value, or no motion.
- **Exits are shorter.** An exit is 50-100 ms shorter than its entrance. Exits do not stagger.
- **Distance adds time.** The table encodes it: a sheet and a screen get longer values than a menu.
- **Few things move at once.** At most 2 or 3 elements move at the same time. One of them is the lead.
- **Perception limits.** A change under about 100 ms looks instant. Ordinary UI motion over 300 ms looks slow. Only overlays, navigation, and rewards go above 300 ms. Nothing goes above 500 ms, except a reward.
- **No overshoot by default.** Overshoot is allowed only in two cases: a gesture that releases with momentum, such as a fling, and a rare reward. Never overshoot a color or an opacity. Never overshoot under reduced motion. A project rule that forbids overshoot wins.
- **Never make the user wait.** The user can interrupt motion. Input works during motion.

## Token proposal

Propose two tiers. Components use only the purpose tier.

1. **Primitive tier**: numbers only, for example `duration-100`, `duration-150`, `duration-200`, `duration-250`, `duration-300`, `duration-350`, `duration-500`, and the four easings above.
2. **Purpose tier**: one token for each purpose that the change uses. Map each one to a primitive. Give each one a usage note of one line.

Example for a change that adds a dialog:

| Token | Value | Usage |
| --- | --- | --- |
| `motion.overlay-enter` | `duration-250` | A dialog opens. |
| `motion.overlay-exit` | `duration-200` | A dialog closes. |
| `easing.enter` | ease-out | An element enters. |
| `easing.exit-in-place` | ease-out | An element closes in place. |

Do not put reduced motion in a token name. Reduced motion is a mode that maps the purpose tokens to their reduced results. When the project has size names for durations, such as `short` or `fast`, keep them. Add the purpose of each one as a comment.

## Sources

The values come from the motion guidance of these sources: Material Design, Apple, IBM Carbon, Microsoft Fluent, Atlassian, GitHub Primer, Nielsen Norman Group, and Emil Kowalski. Where these sources disagree, the band covers the range, and the default follows the majority. The two-tier token format follows GitHub Primer.
