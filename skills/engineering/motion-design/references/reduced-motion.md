# Reduced motion

Each operating system has a setting that asks apps to reduce motion. Read it in one place in the app, and give the result to the components. A component does not read the setting itself.

## Platform settings

| Platform | Setting | Read | Change |
| --- | --- | --- | --- |
| iOS, UIKit | Reduce Motion, in the Motion settings of Accessibility | `UIAccessibility.isReduceMotionEnabled` | `UIAccessibility.reduceMotionStatusDidChangeNotification` |
| iOS and macOS, SwiftUI | Reduce Motion | The environment value `accessibilityReduceMotion` | The environment value updates the view |
| macOS, AppKit | Reduce motion, in the Display settings of Accessibility | `NSWorkspace.shared.accessibilityDisplayShouldReduceMotion` | `NSWorkspace.accessibilityDisplayOptionsDidChangeNotification`, on the notification center of `NSWorkspace.shared`. Read the value again on each notification. |
| Android | The accessibility setting that removes animations, or the animator duration scale in the developer options | `ValueAnimator.areAnimatorsEnabled()`, or the global setting `ANIMATOR_DURATION_SCALE` | A content observer on the `ANIMATOR_DURATION_SCALE` setting |
| Web | The reduce-motion setting of the operating system | The media query `prefers-reduced-motion: reduce` | The `change` event of the media query list |
| Windows, WinRT | Animation effects, in the Visual effects settings of Accessibility | `UISettings.AnimationsEnabled` | `UISettings.AnimationsEnabledChanged` |
| Windows, Win32 | Animation effects | `SystemParametersInfo` with `SPI_GETCLIENTAREAANIMATION` | Read the value again on `WM_SETTINGCHANGE` |

On Android, a scale of 0 makes animations end at once. That gives a jump, not a fade. When the reduced result of an element is a fade, read the setting and apply the fade yourself.

A UI framework can read the setting for you. The companion skill for the stack says what the framework does.

## Standards

- **WCAG 2.3.3, Animation from Interactions** (level AAA): the user can stop motion that an interaction starts, unless the motion is essential. Changes in color and opacity that do not change size, shape, or position are not motion under this rule. See [the WCAG explanation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).
- **WCAG 2.2.2, Pause, Stop, Hide** (level A): some motion needs a way to pause, stop, or hide it. This applies to motion that starts by itself, lasts more than 5 seconds, and shows with other content. A loading animation that is the only content is exempt. See [the WCAG explanation](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).

## Keep and drop

Reduce does not mean remove. Under reduced motion:

| Keep | Drop, or replace with a fade or an instant change |
| --- | --- |
| Opacity fades and color changes | Slides along any axis |
| The end state of each transition | Large scale and zoom changes |
| Motion that follows the finger, such as a drag or a pinch | Parallax, and layers that move at different speeds |
| Normal scrolling | Spins, and changes of depth |
| Progress feedback, without a spin when possible | Bounce and overshoot |
| Motion that is essential to the meaning, in a simple form | Decorative loops, staggers, and motion at the edge of the screen |

## Results by element

When the project defines reduced-motion results, use them. Otherwise use these results:

- Content that enters, leaves, or replaces other content: an opacity fade of 150 ms, with no movement and no scale.
- Press, hover, and selection: keep the color or opacity change. Remove the scale and the movement.
- Stagger: the group fades in together in 150 ms, with no offsets.
- A moving indicator, such as a tab underline: it fades in at its new place in 150 ms.
- Decorative loops and rewards: remove them. Show the still end state.
- Progress: keep it. Use a version that does not spin, when one exists.

Do not set each duration to 0 when code waits for the end of an animation. Use a very short duration, so that the end event still occurs.
