# Glossary

Each term below has one meaning in this repo. Use the term, not the words in its "Not" line. Command names and frontmatter keys keep their own spelling, for example `claude plugin validate` and `disable-model-invocation`.

**ADR**: an architecture decision record in `docs/adr/`. It records a decision about how the skills are built, and why. Not: design record.

**Agent**: the AI coding tool that loads and follows a skill, such as Claude Code, Codex, GitHub Copilot, Junie, Antigravity, or Gemini CLI. Not: harness, runtime, assistant.

**Break check**: a step of the `tdd` skill. Remove or break the code, see the test fail, then restore the code and see it pass. It proves that a test can fail.

**Bucket**: a folder directly under `skills/` that holds skills. The buckets are `engineering/`, `productivity/`, `matt-shims/`, and `in-progress/`.

**Check**: run the checker, or a command that tests a file against rules. Not: validate, verify, confirm.

**Checker**: `scripts/check-skills.mjs`, which `npm run check` runs. Not: validator.

**Companion**: a skill that extends one parent skill with material for one stack. Its description starts with ``Extends `<parent>` with ...``. See ADR 0003. Not: add-on, plugin skill.

**Core skill**: a skill that names no stack. It can have companions. Not: base skill.

**Description**: the `description` value in the frontmatter. Before an agent loads a skill, it sees only the name and the description.

**Extends**: the relation between a companion and its parent. The companion requires the parent, and the parent loads the companion with the hook sentence of ADR 0003. Not: inherits, overrides.

**Focused command**: the command that runs one test or one test file. The `tdd` skill uses it in each red, green, and refactor step.

**Frontmatter**: the YAML block between the first two `---` lines of `SKILL.md`.

**Hard dependency**: a skill that another skill needs to work. The skill lists it in `metadata.requires`.

**Hook sentence**: the exact sentence ``Load each skill in your skill list that extends `<name>` and matches the stack of the project.``. A skill that has companions contains it. See ADR 0003.

**In-progress skill**: a draft skill in `skills/in-progress/`. It sets `metadata.internal: "true"`, so install routes do not offer it. Not: draft skill, except as a short explanation.

**Install route**: a way to put the skills of this repo into an agent. The plugin route uses `.claude-plugin/marketplace.json`. The `npx skills` route copies skill folders.

**Load**: an agent reads the body of a skill into its context. This occurs when a trigger matches the task, when the user types the skill name, or when another skill says ``Load the `<name>` skill.``. Not: invoke, activate, call, fire.

**Mutation check**: a step of the `tdd` skill. List the realistic mutations of the changed code. Each mutation must make a test fail. You do it in thought, with no tool.

**Promote**: move a skill from `in-progress/` to `engineering/`, `productivity/`, or `matt-shims/`, and add it to the plugin manifest. The result is a promoted skill. Not: publish.

**Reference file**: a file in the `references/` folder of a skill. An agent reads it only when `SKILL.md` tells it to.

**Re-review**: a section of the `do-code-review` skill. It marks each earlier finding `addressed` or `not addressed`, and reviews only the diff of the fixes.

**Release**: increase `version` in `.claude-plugin/plugin.json` and in the `matt-shims` entry of `.claude-plugin/marketplace.json`, add a `vX.Y.Z` tag, and create a GitHub release with a changelog. A hotfix is a release too. Plugin installs update only after a release.

**Seam**: the public boundary where a test observes behavior, with no access to the internals. Not: test point, hook.

**Shim**: a skill that takes the exact name that a skill of mattpocock/skills calls, and only loads one skill of this repo. Shims are in `matt-shims/`. See ADR 0005. Not: alias, wrapper.

**Skill**: a folder with a `SKILL.md` file and optional `references/`, `scripts/`, and `assets/` folders, as the Agent Skills specification defines.

**Slice**: one behavior in the `tdd` loop: one test and the code for it. Not: cycle.

**Slice check**: a step of the `tdd` skill after the refactor. Run the checks that the project docs require before a commit, and read the diff of the slice.

**Soft dependency**: a skill that makes another skill better but is not necessary. The skill lists it in `metadata.uses`. The README dependency table shows it in the **Optional** column.

**Spec**: the product document of a feature: goal, user stories, success criteria, scope, and constraints. It states what to build and why, not how. Not: PRD, design doc.

**Stack**: a language, a framework, a platform, a standard, or a vendor and its tools. Examples: Kotlin, Ktor, mobile, OWASP, GitHub. Not: tech stack, ecosystem.

**Stack skill**: a skill for a job that has no generic part. It names its stack in its description and in `compatibility`. It is not a companion.

**Test level**: the scope of a test: unit, integration, or end-to-end. A unit test uses one process. An integration test uses local resources but no device. An end-to-end test uses the real app.

**Trigger**: a phrase or situation in a description that makes an agent load the skill.
