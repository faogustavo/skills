# Glossary

Each term below has one meaning in this repo. Use the term, not the words in its "Not" line. Command names and frontmatter keys keep their own spelling, for example `claude plugin validate` and `disable-model-invocation`.

**ADR**: an architecture decision record in `docs/adr/`. It records a decision about how the skills are built, and why. Not: design record.

**Agent**: the AI coding tool that loads and follows a skill, such as Claude Code, Codex, GitHub Copilot, Junie, Antigravity, or Gemini CLI. Not: harness, runtime, assistant.

**Bucket**: a folder directly under `skills/` that holds skills. The buckets are `engineering/`, `productivity/`, and `in-progress/`.

**Check**: run the checker, or a command that tests a file against rules. Not: validate, verify, confirm.

**Checker**: `scripts/check-skills.mjs`, which `npm run check` runs. Not: validator.

**Description**: the `description` value in the frontmatter. Before an agent loads a skill, it sees only the name and the description.

**Frontmatter**: the YAML block between the first two `---` lines of `SKILL.md`.

**Hard dependency**: a skill that another skill needs to work. The skill lists it in `metadata.requires`.

**In-progress skill**: a draft skill in `skills/in-progress/`. It sets `metadata.internal: "true"`, so install routes do not offer it. Not: draft skill, except as a short explanation.

**Install route**: a way to put the skills of this repo into an agent. The plugin route uses `.claude-plugin/marketplace.json`. The `npx skills` route copies skill folders.

**Load**: an agent reads the body of a skill into its context. This occurs when a trigger matches the task, when the user types the skill name, or when another skill says ``Load the `<name>` skill.``. Not: invoke, activate, call, fire.

**Promote**: move a skill from `in-progress/` to `engineering/` or `productivity/` and add it to the plugin manifest. The result is a promoted skill. Not: publish.

**Reference file**: a file in the `references/` folder of a skill. An agent reads it only when `SKILL.md` tells it to.

**Release**: increase `version` in `.claude-plugin/plugin.json` and add a `vX.Y.Z` tag. Plugin installs update only after a release.

**Skill**: a folder with a `SKILL.md` file and optional `references/`, `scripts/`, and `assets/` folders, as the Agent Skills specification defines.

**Soft dependency**: a skill that makes another skill better but is not necessary. The skill lists it in `metadata.uses`. The README dependency table shows it in the **Optional** column.

**Trigger**: a phrase or situation in a description that makes an agent load the skill.
