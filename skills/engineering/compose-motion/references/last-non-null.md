# Keep the last non-null value

Read this file when a layout needs `AnimatedVisibility` for a nullable value, and `CapturedAnimatedVisibility` does not fit.

The content of `AnimatedVisibility` has no value parameter. It reads the outer state, and that state is already null during the exit. Keep the last non-null value, and show it until the exit ends.

## Find or add the helper

Search the project for a helper that exists: `rememberLastNonNull`, `rememberLatestNonNull`, or `AnimatedNullableVisibility`. Use it when it writes its state after composition, as below.

When the project has no helper, add this one to the shared UI code of the project, one time:

```kotlin
@Composable
fun <T : Any> rememberLastNonNull(value: T?): T? {
    var held by remember { mutableStateOf(value) }
    SideEffect { if (value != null) held = value }
    return value ?: held
}
```

- `SideEffect` writes `held` only after a composition succeeds. A write during composition can keep a value from a composition that never applied.
- A non-null `value` wins at once. Changes while the content is visible show live.
- When `value` becomes null, the helper returns the last value that applied.

## Use it

A contact card shows `lastSeen: String?`. It animates in when the value arrives, and out when the value goes back to null:

```kotlin
val shown = rememberLastNonNull(lastSeen)
AnimatedVisibility(visible = lastSeen != null) {
    shown?.let { LastSeenLabel(it) }
}
```

Drive `visible` from the live value. Render from the held value.

## Traps

- Hold the whole object, not each field. The exit then shows one consistent state.
- Keep the `?.let`. On the first composition the value can be null. The content is not composed then, but the type stays nullable.
- The helper keeps the last object until the composable leaves composition.
- Disable input in the content while `lastSeen` is null. The callbacks of the exiting content hold old data.
- When a new value arrives during the exit, the content turns around and shows the new value. That is the correct result.

Done when the content renders the held value, and `visible` reads the live value.
