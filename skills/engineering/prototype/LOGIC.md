# Logic Prototype

A single, self-contained script (a **runnable demo**) that walks a state model through cases by hand and prints the state after every step. A Kotlin `.main.kts`, or a Swift script for iOS-flavoured logic. Use this when the question is about **business logic, state transitions, or data shape**: the kind of thing that looks reasonable on paper but only feels wrong once you push it through real cases.

The shareable artifact is the **transcript the script prints**, not the script itself: run every scenario, paste the output into the issue or the thread, and a PM or domain expert reads what happened without running anything. So every printed line speaks their language, not the code's; the transcript is the whole artifact. If a non-developer genuinely needs to *drive* the model rather than read it, that's a signal the question is a UI question, so go to [UI.md](UI.md), where previews can be screenshotted.

## When this is the right shape

- "I'm not sure if this state machine handles the edge case where X then Y."
- "Does this data model actually let me represent the case where..."
- "I want to feel out what the API should look like before writing it."
- Anything where someone wants to **step through actions and watch state change**.

If the question is "what should this look like," this is the wrong branch. Use [UI.md](UI.md).

## Process

### 1. State the question

Before writing code, write down what state model and what question you're prototyping. One paragraph, printed as the header when the script starts (not just a comment). A logic prototype that answers the wrong question is pure waste, so make the question explicit so it can be checked later, whether the user is watching now or returning to it AFK.

### 2. Isolate the logic in a portable module

Put the actual logic (the bit that's answering the question) at the top of the script as a small, pure module that could be lifted out and dropped into `commonMain` later. The shell around it is throwaway; this module isn't.

The right shape depends on the question:

- **A pure reducer**: `fun reduce(state: State, action: Action): State`. Good when actions are discrete events and state is a single value.
- **A state machine**: `sealed interface State`, `sealed interface Action`, and an exhaustive `when`. Good when "which actions are even legal right now" is part of the question, and here the compiler enforces the answer: an unhandled combination is a compile error, not a convention.
- **A small set of pure functions** over a plain `data class`. Good when there's no implicit current state, just transformations.
- **A class with a clear method surface** when the logic genuinely owns ongoing internal state.

Pick whichever shape best fits the question being asked, *not* whichever is easiest to wire to a menu. Keep it pure: no `println`, no `readln`, no platform APIs, no `expect`/`actual` inside the module. The script's shell calls in; nothing flows the other direction. This is what makes the prototype useful past its own lifetime: once the question's answered, the validated reducer / machine / function set lifts into the real module on its own.

A `.main.kts` script can't import the project's own classes without plumbing; treat that as a feature, not a limitation. It forces the state model to be re-declared in the script as the portable pure module this step wants.

### 3. Build the script

One file, no build config. The shell has four parts, mirroring how a reader will consume the transcript:

1. **Header**: the question from step 1, printed on start and at the top of `--all` output.
2. **State rendering**: a `fun State.render(): String` that prints the full relevant state as a labelled block (domain words, not a `data class` `toString()` dump), printed after every action so the change is visible. Where it helps a non-developer follow, call out what just changed.
3. **Free play**: an interactive loop: print the legal actions numbered, read a choice with `readlnOrNull()`, apply it, re-render. So anyone at a keyboard can poke at the model in any order.
4. **Guided scenarios**: named walkthroughs (`kotlin prototype.main.kts scenario double-refund`), each resetting to a known initial state, printing a short plain-language description of the situation and what to watch for, then a numbered transcript of every action and the state after it.

Plus the one thing the shell must have: **`--all` runs every scenario in one pass** and prints the full transcript. That output is the shareable artifact: paste it where the discussion lives.

Choose scenarios that demonstrate the awkward cases, the ones hard to reason about on paper: the happy path, a tricky edge case, an attempt at something that should be illegal.

Keep the output clean: clear separators between steps, consistent labels, nothing that competes with the state.

### Running it, in order of preference

1. A `.main.kts` file, run from the IntelliJ / Android Studio gutter arrow, with no CLI setup at all.
2. `kotlin prototype.main.kts` from a terminal; `@file:DependsOn(...)` if it genuinely needs a library.
3. `swift Prototype.swift`, or an Xcode Playground, when the logic is iOS-flavoured.
4. A scratch Gradle module (`./gradlew :prototype:run`), **only** if the logic needs real project types, and accepting that it's no longer throwaway-cheap.

### 4. Hand it over

Post the `--all` transcript, and point at the script for anyone who wants to free-play. The interesting moments are when someone says "wait, that shouldn't be possible" or "huh, I assumed X would be different": those are the bugs in the _idea_, which is the whole point. If they want new actions or a new scenario, add them and re-post the transcript. Prototypes evolve.

### 5. Capture the answer and the prototype

Once the prototype has answered its question, capture the answer, then capture the prototype the way the [SKILL](SKILL.md) describes. The logic-specific mapping: the validated reducer / machine / function set lifts into the real module (the decision, absorbed); the script rides along to the throwaway branch that keeps the prototype as a primary source, and being one file with no build, it stays trivially re-runnable there. The `--all` transcript goes on the issue as the readable record.

## Anti-patterns

- **Don't add tests.** A prototype that needs tests is no longer a prototype.
- **Don't wire it to the real database.** Use in-memory state unless the question is specifically about persistence.
- **Don't generalise.** No "what if we wanted to support X later." The prototype answers one question.
- **Don't blur the logic and the shell together.** If the pure module calls `println`, `readln`, or a platform API, it's no longer liftable. Keep the shell as a thin driver over a pure module.
- **Don't reach for Gradle, a UI framework, or the app module.** One script the user runs from the IDE gutter or one CLI line; wiring the prototype into the app build defeats "throwaway".
- **Don't use `expect`/`actual` or platform APIs.** If answering the question needs a real platform capability, this is a UI or on-device prototype, not a logic one.
- **Don't ship the shell into production.** The menu, the printing, the scenario list are for driving by hand. The reducer behind them is the bit worth keeping.
