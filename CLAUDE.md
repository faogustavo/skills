# Repo rules

This repo publishes agent skills, which `npx skills` and the Claude Code, Codex and Copilot plugin routes install. `AGENTS.md` is a symlink to this file. Edit this one.

Decisions behind these rules live in `docs/adr/`. Read the relevant ADR before a structural change, and record new decisions there.

## Buckets

- `skills/engineering/`: promoted coding and engineering skills.
- `skills/productivity/`: promoted workflow and writing skills.
- `skills/in-progress/`: drafts. Every skill here sets `metadata.internal: "true"`, which hides it from `npx skills` and keeps it out of `plugin.json`.

A skill lives at `skills/<bucket>/<name>/SKILL.md`. Names are unique across buckets, because install directories are flat.

## Adding a skill

1. Copy `template/` to `skills/in-progress/<name>/`.
2. Set `name` to the folder name and write the `description`: what the skill does, then "Use when ..." with concrete triggers.
3. Run `npm run check`.

## Promoting a skill

1. Move the folder to `engineering/` or `productivity/`.
2. Delete `internal: "true"` from `metadata`.
3. Add `./skills/<bucket>/<name>` to `skills` in `.claude-plugin/plugin.json`.
4. Add a row to the Skills table in `README.md`.
5. Run `npm run check -- --write` to refresh the README cross-dependency table, then `npm run check`.

## Frontmatter

Only portable keys, which `scripts/check-skills.mjs` enforces:

- From the spec: `name`, `description`, `license`, `compatibility`, `metadata` (string values only), `allowed-tools`.
- Allowlisted: `disable-model-invocation`. Set it to `true` only together with `agents/openai.yaml` containing `policy.allow_implicit_invocation: false`. The checker rejects one without the other.

To allow another non-spec key, add it to `ALLOWLIST` in `scripts/check-skills.mjs` together with a rule for it, and list it here.

## Composing skills

See [ADR 0001](./docs/adr/0001-short-composable-skills.md). In short:

- One job per skill, as short as possible. Reuse another skill instead of repeating its content.
- Reference another skill with exactly ``Load the `<name>` skill.``. Never name an agent-specific tool such as Claude Code's Skill tool.
- Declare every reference under `metadata`: `requires` (space-separated) when the skill fails without it, `uses` when it only helps. Write "if available" in the body for a `uses` reference.
- A promoted skill depends only on promoted skills.

## Skill content

- Keep `SKILL.md` under 500 lines. Move long material into `references/<topic>.md` (one level deep). Put runnable helpers in `scripts/` and static files in `assets/`.
- Write for any agent. Do not assume Claude-only tools unless the skill is Claude-only, and if so, say that in `compatibility`.
- When porting or adapting a skill from another repo, even an MIT one:
  - Set `metadata.source` to the upstream repo URL.
  - Copy the upstream license into the skill folder as `LICENSE`. `npx skills` installs only the skill folder, so the notice has to travel inside it. The checker fails a skill that has `metadata.source` but no `LICENSE`.
  - Add the project and the files to `THIRD_PARTY_NOTICES.md`, and to the Inspiration table in `README.md` if it is new.
- Inspiration alone (ideas, structure, approach, with no copied text) needs no notice. Credit the project in the Inspiration table.
- No emoji. No em-dashes.

## Checks and releases

- Run `npm run check` before every commit. CI runs it too, and also checks that `npx skills` discovers every promoted skill.
- After editing either `.claude-plugin/*.json`, run `claude plugin validate .` and `claude plugin validate .claude-plugin/marketplace.json --strict`. The plugin check warns `ICON_MISSING` until `.claude-plugin/icon.png` exists, so it only passes `--strict` once an icon is added.
- To release, bump `version` in `.claude-plugin/plugin.json` (semver), commit, and tag `vX.Y.Z`. Plugin installs only update when the version changes. `npx skills update` follows the default branch.
