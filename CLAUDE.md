# Repo rules

This repo contains agent skills. Two install routes install them: the `npx skills` route, and the plugin route for Claude Code, Codex, and Copilot. `AGENTS.md` is a symlink to this file. Edit this file only.

The decisions behind these rules are in `docs/adr/`. Read the related ADR before a structural change. Record each new decision there. Use the terms in [docs/GLOSSARY.md](./docs/GLOSSARY.md).

## Buckets

- `skills/engineering/`: promoted skills for code and engineering.
- `skills/productivity/`: promoted skills for workflow and writing.
- `skills/matt-shims/`: promoted shims for the skill names that mattpocock/skills calls. [ADR 0005](./docs/adr/0005-workflow-from-mattpocock-skills.md) gives the full decision. A shim only loads one skill of this repo. These shims ship as their own `matt-shims` entry in `marketplace.json`, not in `plugin.json`.
- `skills/in-progress/`: drafts. Each skill here sets `metadata.internal: "true"`. This value hides the skill from `npx skills` and keeps it out of `plugin.json`.

A skill is at `skills/<bucket>/<name>/SKILL.md`. Each name is unique across all buckets, because install folders are flat.

## Add a skill

1. Copy `template/` to `skills/in-progress/<name>/`.
2. Set `name` to the folder name. If an agent has a built-in command with the same name, add a verb prefix. Example: `do-code-review`. Exception: a shim in `matt-shims/` uses the exact name that the skill of mattpocock/skills calls.
3. Write the `description`: what the skill does, then "Use when ..." with concrete triggers.
4. Run `npm run check`.

## Promote a skill

1. Move the folder to `engineering/`, `productivity/`, or `matt-shims/`.
2. Remove `internal: "true"` from `metadata`.
3. Add `./skills/<bucket>/<name>` to `skills` in `.claude-plugin/plugin.json`. For a shim, add `./<name>` to `skills` of the `matt-shims` entry in `.claude-plugin/marketplace.json`.
4. Add a row to the Skills table in `README.md`.
5. Run `npm run check -- --write`. This command updates the cross-dependency table in `README.md`.
6. Run `npm run check`.

## Frontmatter

Use only portable keys. The checker (`scripts/check-skills.mjs`) rejects other keys.

- Keys from the specification: `name`, `description`, `license`, `compatibility`, `metadata` (string values only), `allowed-tools`.
- Allowed extra key: `disable-model-invocation`. Set it to `true` only when `agents/openai.yaml` sets `policy.allow_implicit_invocation: false`. The checker rejects either key when the other is missing.

To allow another extra key:

1. Add the key to `ALLOWLIST` in `scripts/check-skills.mjs`.
2. Add a rule for the key in the checker.
3. Add the key to this list.

## Composing skills

[ADR 0001](./docs/adr/0001-short-composable-skills.md) gives the full decision. The short rules:

- Give each skill one job. Make it as short as possible.
- Load another skill. Do not copy its content.
- To load another skill, write ``Load the `<name>` skill`` exactly. Text can follow the name: ``Load the `tdd` skill to build each ticket.``
- Do not name a tool that only one agent has, such as the Skill tool of Claude Code.
- Declare each loaded skill under `metadata`:
  - `requires`: the skill fails without it. Separate names with spaces.
  - `uses`: the skill is better with it but works without it. In the body, add "if available" to the load sentence.
- A promoted skill depends only on promoted skills.

## Generic skills and companions

[ADR 0003](./docs/adr/0003-generic-skills-and-companions.md) gives the full decision. The short rules:

- A stack is a language, a framework, a platform, a standard, or a vendor and its tools.
- A core skill names no stack. It assumes only git, a shell, and the project's own commands to test, build, and lint.
- Exception: a core skill can use an open data service that covers all stacks, such as OSV. The skill must work without it and send it no private data.
- Exception: a core skill can name the accessibility settings of each platform and the accessibility standards for all stacks, such as the reduced-motion setting and WCAG. Put them in a reference file, one row for each platform, with no implementation code.
- In a core skill, write examples in prose or in pseudocode. Put real code in a companion.
- Put material for one stack in a companion. A companion obeys these rules:
  - Its description starts with ``Extends `<parent>` with ...``.
  - It lists the parent in `metadata.requires`.
  - Its body says ``Load the `<parent>` skill.``.
  - It does not repeat the parent.
  - It has one parent. The parent can be a companion. The chain has no cycles.
  - When it is promoted, it goes in the same bucket as its parent.
- Each skill that has a companion contains this exact sentence: ``Load each skill in your skill list that extends `<name>` and matches the stack of the project.``. Replace `<name>` with the name of the skill. The checker ignores this sentence when it compares load sentences and declarations.
- A job with no generic part can have a stack skill. State the stack in the description and in `compatibility`.
- When you port a skill, drop its stack material. Keep it in a companion only when the user asks.

## Skill content

- Keep `SKILL.md` under 500 lines. Move long material to `references/<topic>.md`, one level deep.
- Put scripts in `scripts/` and static files in `assets/`.
- Write for all agents. Use a tool of one agent only in a skill for that agent. Then state that agent in `compatibility`.
- End each step of a skill with a condition that the agent can check, such as "Done when ...".
- When you port or adapt a skill from another repo, do these steps. They also apply when the license is MIT.
  1. Set `metadata.source` to the URL of the source repo.
  2. Copy the source license into the skill folder as `LICENSE`. `npx skills` installs only the skill folder, so the notice must be in that folder. The checker fails a skill that has `metadata.source` but no `LICENSE`.
  3. Add the project and the files to `THIRD_PARTY_NOTICES.md`.
  4. Add the project to the Inspiration table in `README.md` if the table does not have it.
- A skill that uses only ideas, structure, or approach from a project, with no copied text, needs no notice. Add the project to the Inspiration table.

## Writing rules

[ADR 0002](./docs/adr/0002-ste-based-plain-english.md) gives the decision. The full rules are in [plain-english.md](./skills/productivity/write-skill/references/plain-english.md).

Two modes:

- **Strict**: `SKILL.md` files, their reference files, and this file. Obey all rules.
- **Light**: `README.md`, the ADRs, the glossary, and `THIRD_PARTY_NOTICES.md`. Obey the sentence rules. Treat the word rules as advice.

Sentence rules:

- Use the active voice.
- Give one instruction in each sentence.
- Use 20 words maximum in an instruction and 25 words maximum in a description.
- Use one-word verbs, not phrasal verbs: "start", not "kick off".
- Use simple tenses: "the check failed", not "the check has failed".
- Use three nouns maximum in a noun group.
- Keep all the words of a sentence. Do not remove articles or verbs to make it shorter.
- Keep each hedge, condition, and number.
- Give each paragraph one topic and six sentences maximum.
- Use a list for three or more steps or conditions.
- Do not use semicolons, em dashes, or emoji.

Word rules:

- Use one word for one meaning. Use the glossary terms.
- Use the verb, not a noun made from the verb: "check the file", not "do a check of the file".

## Checks and releases

- Run `npm run check` before each commit. CI also runs it. CI also checks that `npx skills` finds each promoted skill.
- After you edit `plugin.json` or `marketplace.json` in `.claude-plugin/`, run `claude plugin validate .` and `claude plugin validate .claude-plugin/marketplace.json --strict`.
- The plugin check gives the warning `ICON_MISSING` until `.claude-plugin/icon.png` exists. Thus the plugin check passes `--strict` only after you add an icon.
- To release, a hotfix included, do these steps. [ADR 0006](./docs/adr/0006-release-version-tag-github-release.md) gives the full decision.
  1. Increase `version` in `.claude-plugin/plugin.json` and in the `matt-shims` entry of `marketplace.json`. Use semver. The two values must be equal.
  2. Commit.
  3. Add the tag `vX.Y.Z`. Push the commit and the tag.
  4. Create a GitHub release for the tag, with a changelog. ADR 0006 gives the format.
  A release is complete only when the version, the tag, and the GitHub release exist.
- Plugin installs update only when the version changes. `npx skills update` uses the default branch.
