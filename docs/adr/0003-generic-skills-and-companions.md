# Generic skills and companions

Each skill works on its own and does not depend on one stack. Material for one stack goes in a companion skill that extends a core skill. For example, `tdd` teaches the TDD loop for all languages. `kotlin-tdd` extends `tdd` with Kotlin patterns, and `ktor-tdd` extends `kotlin-tdd` with patterns for Ktor servers.

The skills in this repo must work in many languages, frameworks, and platforms. Upstream skills often mix a strong generic core with material for web development. An agent that reads a jest example writes jest-style tests in a Kotlin project. A generic core with small companions gives each project only the material that applies to it.

## Terms

- **Stack**: a language, a framework, a platform, a standard, or a vendor and its tools. Platforms include web, mobile, CLI, and library. Standards include OWASP and MASVS. Vendors include GitHub, Linear, Jira, and CI services.
- **Baseline**: what a core skill can assume in each project. The baseline is git, a shell, and the project's own commands to test, build, and lint.
- **Core skill**: a skill that names no stack.
- **Companion**: a skill that extends one parent skill with material for one stack.
- **Stack skill**: a skill for a job that has no generic part, such as "upgrade the Kotlin version".

## Core skills

A core skill names no stack. It assumes only the baseline. Its examples are prose or short pseudocode that is not a real language. Real code goes in companions.

### Exception: open data services for all stacks

A core skill can use an open data service that covers all stacks, such as the [OSV](https://osv.dev) vulnerability database. The service must obey these conditions:

- It is free and open, and it covers the ecosystems of most stacks.
- The skill works without it. When the service cannot answer, the skill reports "not checked".
- The skill sends no private data to it, such as the names of internal packages.

The vendor rule prevents lock-in: a core that needs GitHub fails for GitLab users. A service with these conditions fails for nobody. `do-code-review` uses OSV under this exception.

### Exception: accessibility settings and standards for all stacks

A core skill can name the accessibility settings of the operating systems and the accessibility standards that apply to all stacks, such as the reduced-motion setting and WCAG. These rules apply:

- The skill gives one row for each platform: the name of the setting, the API that reads it, and the event that reports a change. It gives no implementation code.
- The skill states each standard in its own words, with a link to the source.
- The material is in a reference file of the core, not in its steps.

An accessibility duty applies in each stack, and a project with no companion still needs it. `motion-design` uses this exception for reduced motion.

## Companions

A companion obeys these rules:

- Its description starts with the marker ``Extends `<parent>` with ...``, for example: "Extends `code-review` with OWASP checks for web apps. Use when ...". The rest of the description gives the stack triggers.
- It lists the parent in `metadata.requires`. Its body says ``Load the `<parent>` skill.``, as ADR 0001 requires.
- It holds only the material for its stack. It does not repeat the parent.
- It has one parent. A companion can extend another companion, so stacks can have layers: language, then framework. The chain has no cycles.
- When it is promoted, it goes in the same bucket as its parent. In `in-progress/`, it can extend a promoted parent. Its name is free, for example `web-security-review`.

Before an agent loads a skill, it sees only the name and the description. Thus the marker is in the description, where the agent can see it.

## The hook sentence

A parent finds its companions with this exact sentence:

> Load each skill in your skill list that extends `<name>` and matches the stack of the project.

Each skill that has a companion in this repo must contain this sentence. Other skills can contain it too, so that companions from other repos can connect to them. The parent never names its companions. Thus a new companion does not change its parent.

The hook sentence is an exception to ADR 0001. It loads skills that the parent does not declare, because the parent cannot know them. The checker ignores it when it compares load sentences and declarations.

A companion loads its parent, and the hook of the parent can then match the same companion. An agent loads each skill one time. It does not load a skill again when that skill is already in its context.

## Stack skills

Some jobs have no generic part. Such a skill can name its stack. It states the stack in its description and in `compatibility`. It has no marker.

## Ported skills

When we port a skill that mixes generic and stack material, the core skill gets the generic part. We drop the stack material, unless the user asks for a companion that keeps it.

## Checker

`npm run check` checks these points:

- A description has one marker at most, and the marker is at the start.
- The parent in the marker is also in `metadata.requires`. Thus the ADR 0001 checks also apply: the parent exists, the body loads it, and a promoted companion has a promoted parent.
- Each skill that has a companion contains the hook sentence. A hook sentence names its own skill.
- The chain of parents has no cycles.
- A promoted companion is in the same bucket as its parent.

The checker cannot tell whether a core skill is generic. The author and the reviewer decide that.

## Considered options

- **The core lists its companions in `metadata.uses`.** Dropped: the core then names stacks, and each new companion changes the core.
- **Companions without a hook sentence in the parent.** Dropped: when the user asks for TDD in a Kotlin project, the agent can load `tdd` and miss `kotlin-tdd`.
- **The name pattern `<stack>-<core>` as the marker.** Dropped: it forces names such as `web-code-review-security`. The agent sees the description, so a marker there works with free names.
- **Real code in a core, labeled as an example.** Dropped: an example steers the agent toward its language, label or not.
- **Each example in several languages.** Dropped: it costs tokens on each load and still does not cover most languages.
- **Vendors out of scope.** Dropped: a core that needs GitHub fails for GitLab users. That is the same problem as a core that needs one language.
- **A core skill as the parent of each stack skill.** Dropped: a thin, artificial core adds one more load and gives nothing.
- **Flat companions only.** Dropped: stacks have layers. Without chains, a framework companion must load the language companion in a second way.
- **OSV only in a companion, or only in `mobile-security-review`.** Dropped: OSV works for each stack, so each review must get the check. A companion for OSV also fits the hook badly, because it matches each project.
- **Platform accessibility notes only in companions.** Dropped: a project with no companion then gets no reduced-motion notes, and the duty applies in each stack.
- **The rules now, the checker later.** Dropped: the user wanted the rules enforced from the first companion.
