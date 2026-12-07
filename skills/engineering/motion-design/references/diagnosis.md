# Diagnose odd motion

When the project has a motion system, a bad curve is rarely the cause. The usual causes are the wrong value, too many moving parts, or the wrong API. Check them in that order.

## Loop

1. **Reproduce.** Capture the start, the midpoint, and the end with a test that stops the animation clock. You can also slow the animations, or record the screen. Done when you can show the odd motion on demand.
2. **Classify** the symptom with the table below. The companion skill for the stack adds rows. Done when one row matches.
3. **Change one variable.** Change the value first, then the choreography, then the API. Keep the rest the same. Done when the change is one edit.
4. **Check.** Watch the motion again with full motion and with reduced motion. Check the frequency against the value. Done when the symptom is gone in both modes, and the value fits the frequency.

## Symptoms

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Everything arrives at once and looks cheap | No cast and no lead | Do the choreography method. Give each container one entrance. |
| Floaty or slow | The value is larger than the frequency allows | Use a smaller value. |
| Stiff or mechanical | A linear easing on a state change, or a value for another purpose | Use the value for the purpose. Linear is for opacity, spinners, and progress. |
| Pops or jumps | A property changes with no animation, or the identity of the content changes on each update | Give the property a value. Keep the identity of the content stable. |
| Content disappears on the first frame of its exit | The exit lost the data that it shows | Keep the last value until the exit ends. |
| Two things move but look unrelated | Elements that move together have different values | Use one value. Differ only in the start. |
| A child movement is missing | A child animates inside a parent that fades | Move the movement to the parent, or remove the nesting. |
| Stutters or drops frames | A value is read during layout on each frame, or a size animates in a long list | Read the value in the drawing phase. Animate a drawing property, not the layout. |
| Restarts or snaps back on an interruption | The animation goes to an old target | Start from the visible value and go to the latest target. |
| Plays again when the screen shows again | The animation starts from zero on each display | Start from the current state. |
| Good one time, tiring on repeat | The value is too large for the frequency | Use a smaller value, or remove the motion. |
| Bounces or overshoots | A spring or a curve that overshoots | Remove it, unless it is a momentum gesture or a rare reward. |
| Reduced motion shows a jump where a fade is due | The code does not use the reduced result of the motion system | Take the value from the motion system. |
| One value feels wrong everywhere | The value in the motion system is wrong | Tell the owners of the motion system. Do not change one call site. |
