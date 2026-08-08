# UI Prototype

Generate **several radically different UI variations** as named previews in a single throwaway file: `@Preview` composables on Android/Compose Multiplatform, `#Preview` views in SwiftUI. The user scrolls the preview pane, picks one (or steals bits from each), then throws the rest away.

If the question is about logic/state rather than what something looks like, this is the wrong branch. Use [LOGIC.md](LOGIC.md).

## When this is the right shape

- "What should this screen look like?"
- "I want to see a few options for this dashboard before committing."
- "Try a different layout for the settings screen."
- Any time the user would otherwise spend a day picking between three vague mockups in their head.

## Two sub-shapes: strongly prefer sub-shape A

A UI prototype is much easier to judge when it's **butting up against the rest of the app**: real theme, real chrome, real data density. A variant rendered bare in a vacuum always looks fine. Default to sub-shape A; only reach for sub-shape B when the question genuinely can't be answered by a static preview.

### Sub-shape A: previews beside the real screen (preferred)

The throwaway file lives next to the screen it prototypes (`ui/order/OrderScreenPrototypePreviews.kt`, `Order/OrderScreenPreviews.swift`). Every variant takes **the same state type the real screen takes**, fed from **one shared realistic fixture** (`previewOrderState()`), so all variants are judged at identical density. Each preview wraps its variant in the app's real theme and scaffold (`AppTheme { Scaffold(topBar = { AppTopBar() }) { VariantA(state) } }`), which is how the real-header, real-chrome property is preserved without a route.

If the prototype is for something that doesn't yet have a screen but *would naturally live inside one* (a new section of the dashboard, a new card on the settings screen, a new step in an existing flow), that's still sub-shape A. Render the variants inside a preview of the host screen.

Nothing here can ship: previews live beside debug code, `@Preview` bodies are stripped from release builds by R8, and `#Preview` blocks compile only under `DEBUG`.

### Sub-shape B: a debug-only variant screen on device (last resort)

Only for questions a static preview cannot answer: interaction, animation, real network data, scroll performance, insets and system bars, the keyboard, an interop `UIViewRepresentable`/`AndroidView`.

Build a **throwaway screen** reachable from a dev-menu entry, gated behind `BuildConfig.DEBUG` / a `debug` source set / `#if DEBUG`, with a segmented control or top-bar picker cycling the variants. Name it so it's obviously a prototype (put `Prototype` in the file and screen name). This is the one sub-shape that still needs the "never ships to users" rule: check the gate, not just the intent.

Before committing to sub-shape B, sanity-check: can a preview with a richer fixture answer this? A device build is roughly 10× the loop time of a preview.

## Process

### 1. State the question and pick N

Default to **3 variants**. More than 5 stops being radically different and starts being noise, so cap there.

Write down the plan in one line, in a top-of-file comment:

> "Three variants of the settings screen, as named previews in `SettingsScreenPrototypePreviews.kt`."

This works whether the user is here to push back or not.

### 2. Generate radically different variants

Draft each variant. Hold each one to:

- The screen's purpose and the state it has access to: the same state type as the real screen, from the shared fixture.
- The project's design system: `MaterialTheme` / Material 3, the app's own `AppTheme` tokens, SwiftUI's environment styling, or plain composables.
- A clear name, e.g. `VariantA`, `VariantB`, `VariantC`.

Variants must be **structurally different**: different layout, different information hierarchy, different primary affordance, not just different colours. Three slightly-tweaked card lists isn't a UI prototype, it's wallpaper. If two drafts come out too similar, redo one with explicit "do not use a card list" guidance.

### 3. Name them

There is no switcher to build; the preview pane lists every preview in the file, and the name *is* the label:

```kotlin
@Composable
private fun VariantA(state: OrderState) { /* … */ }

@Preview(name = "A: dense list", showBackground = true)
@Composable
private fun PreviewVariantA() =
    AppTheme { Scaffold { VariantA(previewOrderState()) } }
```

```swift
#Preview("A: dense list") {
    VariantA(state: .previewOrder)
}
```

Give every preview a name that carries the variant key and its idea (`B: sidebar layout`), so the pane reads like the option list it is.

### 4. Render them

The user is usually AFK, so don't rely on "open the pane and look"; produce shareable images:

- **Android / Compose**: Paparazzi, Roborazzi, or Compose Preview screenshot testing (`./gradlew :app:updateDebugScreenshotTest`) render the previews to PNGs without an emulator.
- **iOS**: a snapshot-testing target, or `xcrun simctl io booted screenshot` after pushing each variant to the simulator.

Attach the images to the issue or paste them into the thread, labelled with the variant names.

### 5. Hand it over

Surface the file path and the preview names, plus the rendered screenshots. If you built sub-shape B, name the dev-menu entry and the build variant to run. The interesting feedback is usually **"I want the header from B with the sidebar from C"**, which is the actual design they want.

### 6. Capture the answer and clean up

Once a variant has won, capture the answer (which variant and why), then capture the prototype the way the [SKILL](SKILL.md) describes. Fold the winner into the real code and move the rest onto the throwaway branch, not into main:

- **Sub-shape A**: fold the winner into the real composable/view; delete the preview file from main.
- **Sub-shape B**: promote the winning variant to a real screen; delete the debug screen and its picker from main.

The full set of variants is the primary source, so it lands on the throwaway branch, not the bin, since variant composables left in the main branch rot fast and confuse the next reader.

## Anti-patterns

- **Variants that differ only in colour or copy.** That's a tweak, not a prototype. Real variants disagree about structure.
- **Sharing too much code between variants.** A shared top bar is fine; a shared layout defeats the point. Each variant should be free to throw out the layout.
- **Wiring variants to real mutations.** Read-only prototypes are fine. If a variant needs to mutate, point it at a stub: the question is "what should this look like", not "does the backend work".
- **A preview that only renders the empty state.** Feed the fixture real-length strings, long names, 40 rows. A variant judged on three placeholder items always looks fine.
- **Promoting the prototype directly to production.** The variant code was written under prototype constraints (no tests, minimal error handling). Rewrite it properly when you fold it in.
