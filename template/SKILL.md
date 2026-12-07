---
name: template
description: One sentence on what the skill does. Then "Use when ..." with the concrete triggers (phrases, file types, situations) that should make an agent load it.
license: MIT
metadata:
  internal: "true"
---

# Template

Copy this folder to `skills/in-progress/<name>/` and rename `name` above to match the folder. Keep `internal: "true"` until the skill is promoted.

Porting or adapting a skill from another repo? Add `source: "<upstream repo URL>"` under `metadata`, copy the upstream license into this folder as `LICENSE`, and add an entry to `THIRD_PARTY_NOTICES.md`.

## When to use

- Trigger 1
- Trigger 2

## Steps

1. First bounded action.
2. Second bounded action.

## References

Keep this file under 500 lines. Move long material into `references/<topic>.md` (one level deep) and link it here. Put runnable helpers in `scripts/` and static files in `assets/`.
