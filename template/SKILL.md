---
name: template
description: One sentence on what the skill does. Then "Use when ..." with the concrete triggers (phrases, file types, situations) that make an agent load it.
license: MIT
metadata:
  internal: "true"
---

# Template

Copy this folder to `skills/in-progress/<name>/`. Change `name` above to the folder name. Keep `internal: "true"` until you promote the skill.

To port or adapt a skill from another repo:

1. Add `source: "<URL of the source repo>"` under `metadata`.
2. Copy the source license into this folder as `LICENSE`.
3. Add an entry to `THIRD_PARTY_NOTICES.md`.

To load another skill, write ``Load the `<name>` skill.``. Then add its name to `metadata.requires` if this skill fails without it. Add it to `metadata.uses` if it only makes the result better. Read `docs/adr/0001-short-composable-skills.md` for the full rules.

Do not name a stack in a core skill. For a companion, start the description with ``Extends `<parent>` with ...``. Read `docs/adr/0003-generic-skills-and-companions.md` for the full rules.

Write in plain English. Read `skills/productivity/write-skill/references/plain-english.md` and `docs/GLOSSARY.md`.

## When to use

- Trigger 1
- Trigger 2

## Steps

1. First action, with a "Done when ..." condition.
2. Second action, with a "Done when ..." condition.

## References

Keep this file under 500 lines. Move long material to `references/<topic>.md`, one level deep, and link it here. Put scripts in `scripts/` and static files in `assets/`.
