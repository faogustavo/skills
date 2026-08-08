---
name: prototype
description: Build a throwaway prototype to answer a design question. Use when the user wants to sanity-check whether a state model or logic feels right, or explore what a UI should look like.
---

# Prototype

A prototype is **throwaway code that answers a question**. The question decides the shape.

## Pick a branch

Identify which question is being answered, using the user's prompt, the surrounding code, or by asking if the user is around:

- **"Does this logic / state model feel right?"** → [LOGIC.md](LOGIC.md). Write a runnable script (a Kotlin `.main.kts` or a Swift script) with free-play stepping plus named guided scenarios, that pushes the state machine through cases that are hard to reason about on paper and prints what happened at every step.
- **"What should this look like?"** → [UI.md](UI.md). Generate several radically different UI variations as named `@Preview` / `#Preview` functions in one throwaway file, flipped through in the preview pane.

The two branches produce very different artifacts, so getting this wrong wastes the whole prototype. If the question is genuinely ambiguous and the user isn't reachable, default to whichever branch better matches the surrounding code (a `commonMain` module → logic; a screen or composable/view → UI) and state the assumption at the top of the prototype.

## Rules that apply to both

1. **Throwaway from day one, and clearly marked as such.** Locate the prototype code close to where it will actually be used (next to the module or page it's prototyping for) so context is obvious, but name it so a casual reader can see it's a prototype, not production. For an on-device variant screen, obey whatever navigation convention the project already uses (the nav graph, the coordinator) and keep it in a debug source set; don't invent a new top-level entry point.
2. **Trivial to run.** A UI prototype is one file the IDE renders: open it and the previews are there. A logic prototype is one command or one gutter click: `kotlin prototype.main.kts`, `swift Prototype.swift`. Either way, no build config to touch and no thinking required to start it.
3. **No persistence by default.** State lives in memory. Persistence is the thing the prototype is _checking_, not something it should depend on. If the question explicitly involves a database, hit a scratch database or a file in the app's cache directory with a clear "PROTOTYPE, wipe me" name.
4. **Skip the polish.** No tests, no error handling beyond what makes the prototype _runnable_, no abstractions. The point is to learn something fast.
5. **Surface the state.** After every action (logic), print the full relevant state so the user can see what changed. For UI, each preview *names* the state it renders (`@Preview(name = "B: empty cart")`); previews are declarative, so the state lives in the fixture, not in a print.
6. **Capture it when done.** Fold any validated decision into the real code, then capture the prototype itself as a **primary source**: commit it to a throwaway branch, out of main, and leave a context pointer to that branch on the implementation issue. Capture the answer too (the verdict and the question it settled) in the issue or a commit. The main branch keeps only the validated decision.
