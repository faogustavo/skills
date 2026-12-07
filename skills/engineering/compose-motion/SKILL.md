---
name: compose-motion
description: "Extends `motion-design` with Jetpack Compose and Compose Multiplatform animation APIs, lifecycle, and cost rules. Use when you write or review animation in a Compose UI."
license: MIT
compatibility: "Jetpack Compose and Compose Multiplatform."
metadata:
  requires: "motion-design"
---

# Compose motion

Load the `motion-design` skill. That skill decides whether a thing moves and which value it uses. This skill adds the Compose part: the API, the lifecycle, the cost, and the tests. In the examples, `spec(value)` means the animation spec that the motion system of the project gives for that value. Use the real helper of the project.

## API choice

Pick the smallest API that does the job.

| Need | API | Spec |
| --- | --- | --- |
| One value follows state | `animate*AsState` | `spec(value)` |
| Several values change on the same trigger | One `updateTransition` | Each child uses the same spec |
| A container changes size | `animateContentSize` | `spec(value)` |
| One content replaces another | `AnimatedContent` | `transitionSpec` built from the specs of the value |
| A plain crossfade | `Crossfade` | `animationSpec = spec(value)` |
| Content enters or leaves the tree | `AnimatedVisibility` | `fadeIn(spec(value))`, plus a slide or a scale only when the reduced result allows it. For a nullable value, prefer `AnimatedContent`. See "Nullable values and slots". |
| Gesture or imperative control | `Animatable` | `snapTo` while the finger holds the value. `animateTo(target, spec(value))` on release. |
| Repeats forever | `rememberInfiniteTransition` | An `infiniteRepeatable` spec from the motion system, behind a check that loops are allowed |
| A list item moves on reorder | `Modifier.animateItem()` in a lazy list, Compose Foundation 1.7 or later | Specs from the motion system |

Do not call `tween`, `spring`, `keyframes`, or `CubicBezierEasing` at a call site when the project has a motion system. Those calls belong in the theme code of the project.

For a stagger offset, wait with `delay(step)` in a coroutine, or use the delay helper of the motion system. Do not put a fixed `delayMillis` number in a spec.

Done when each animation uses the smallest API that fits, and each spec comes from the motion system.

## Lifecycle

- `AnimatedVisibility` removes its content from composition after the exit. An alpha animation keeps the content composed, so state and focus stay. Choose by what must stay.
- `AnimatedContent` uses `targetState` as the identity of what it shows. A value that changes while the content stays the same plays the animation for nothing. Give a stable `contentKey` when the state holds more than the identity.
- In the `AnimatedContent` content lambda, read the lambda parameter, not the outer state. Then the exiting content keeps its own value.
- `AnimatedContent` adds a spring `SizeTransform` by default. Pass `SizeTransform` with a spec from the motion system, or `using null` when the size must not change.
- Values that must stay in sync go in one transition.
- `Animatable` must be in `remember`. Key a `LaunchedEffect` that drives it on the target.

## Nullable values and slots

Content that shows a nullable value can go blank or crash during its exit. The exit runs after the value is already null.

1. **Prefer `AnimatedContent`.** Use `AnimatedContent(targetState = value) { v -> if (v != null) ... }`, or `Crossfade`. Read `v`, never the outer state. The exiting slot then keeps the old value. A nullable target gives two identities: `null` to a value, and a value to `null`.
2. **Keep the keys apart.** Do not give the old and the new value the same `contentKey`. That replaces the old slot. The exit then shows the new value.
3. **Target an identity for a slot.** Use an enum, a sealed type, or null, such as for a trailing icon. Map it to the composable inside the content. A composable lambda as the target compares by instance:
   - A new instance with the same icon plays the animation for nothing.
   - A lambda that changes its icon inside does not animate.
   - When the slot must stay a lambda, pass a key next to it. Use the key as `contentKey`.
4. **Use `AnimatedVisibility` only when the layout needs it**, such as for expand and shrink, `animateEnterExit`, or `AnimatedVisibilityScope`. Find the Compose animation version in the build files or the version catalog:
   - With version 1.13 or later, use `CapturedAnimatedVisibility(visible = value != null) { value?.let { ... } }` when the exit needs no gestures, no inner animation, and no scope. The exit animates a captured frame of the content. Check that the Compose version of the project has it, also for Compose Multiplatform.
   - In all other cases, read [references/last-non-null.md](references/last-non-null.md).
5. **Disable input during the exit.** The exiting content is live, and its callbacks hold old data.

Done when each nullable value and each slot uses one of these patterns.

## Modifier order for `animateContentSize`

`animateContentSize` animates the size of the modifiers after it. Put `clip`, `background`, and `border` before it, so they follow the animated bounds. Put the size modifiers after it.

## Cost

- Read an animated value in a lambda modifier: `graphicsLayer { }`, `drawBehind { }`, or `Modifier.offset { }`. Then a frame skips composition and layout.
- Use `derivedStateOf` when a value changes more often than the UI needs.
- A row in a lazy list gets no `AnimatedContent` and no size animation.
- Give each animation a `label`. The animation inspector of Android Studio shows it.

## Traps

- A nested `AnimatedVisibility` inside a parent that fades loses the slide of the child.
- `AnimatedVisibility(visible = item != null)` that reads `item` in its content shows empty content during the exit. See "Nullable values and slots".
- A scale from an anchor needs the correct `TransformOrigin`. A slide needs `clipToBounds()`.
- A list needs keys, so the correct item animates on a reorder.
- `Animatable(0f)` with a `LaunchedEffect` plays again on the first composition and each time the screen shows again. Start from the current state.

## Extra diagnosis rows

Add these rows to the symptom table of the core:

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Size jumps with a spring after a content swap | The default `SizeTransform` of `AnimatedContent` | Pass `SizeTransform` with a project spec, or `using null`. |
| The animation plays again on each update | `targetState` holds more than the identity | Give a stable `contentKey`. |
| Recomposition on each frame | An animated value read in composition | Read it in `graphicsLayer { }` or `drawBehind { }`. |
| Content goes blank or crashes on exit | An `AnimatedVisibility` content reads a nullable outer value | Use a pattern from "Nullable values and slots". |
| A slot animates when nothing changed, or does not animate on a change | A composable lambda is the target | Make the target an identity, or pass a key as `contentKey`. |

## Review search

In Review mode, search the scope with this pattern:

```
animate[A-Za-z]*AsState|animateContentSize|animateItem|animateEnterExit|animateFloat|animateTo|animateDecay|Animatable|AnimatedVisibility|AnimatedContent|Crossfade|SharedTransitionLayout|updateTransition|rememberInfiniteTransition|tween\(|spring\(|keyframes\(|infiniteRepeatable|repeatable\(|CubicBezierEasing|snap\(
```

Add the names of the animation helpers of the project. Search `graphicsLayer` separately, and keep only the hits that read an animated value.

## Reduced motion

The core skill gives the results for each element. In Compose, the framework handles part of the setting:

- **Android**: since Compose UI 1.2.0, Compose follows the animator duration scale of the system. It updates when the scale changes. A scale of 0 ends `Animatable`, `animate*AsState`, and transition animations on the next frame. It stops `rememberInfiniteTransition` at its end value. That is a jump, not a fade. To give a fade, read the setting and give the result to the UI.
- **iOS, Compose Multiplatform**: in the source as of 2026, Compose reads Reduce Motion and sets the duration scale to 0. It reads the setting again only when the window moves or the scene becomes active. It does not listen for the change notification.
- **Desktop and web, Compose Multiplatform**: Compose does not read the setting. Read it through platform interop. On the web, use `window.matchMedia("(prefers-reduced-motion: reduce)")`.
- A custom loop with `withFrameNanos` ignores the duration scale. Read `coroutineContext[MotionDurationScale]` in the loop, or use the reduced result of the project.

Give the result to the UI through a `CompositionLocal` or the motion system of the project.

## Test the motion

Test the motion with the test clock of Compose:

1. Set `composeTestRule.mainClock.autoAdvance = false`.
2. Change the state that starts the animation.
3. Call `mainClock.advanceTimeBy(...)` to the start, the midpoint, and the end. Check the UI at each point.
4. Run the test with full motion and with reduced motion. For reduced motion, set the reduced-motion input of the project, such as its `CompositionLocal`, in the test content.

Done when the test checks the start, the midpoint, and the end in both modes.
