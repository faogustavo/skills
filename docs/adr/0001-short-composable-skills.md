# Short, composable skills

Each skill does one job, in as few lines as it can. A workflow skill orchestrates by loading other skills, not by copying their content. For example, `implement-spec` loads `implement`, which loads `tdd`; `tdd` is written once and every workflow that needs it reuses it.

Short skills cost fewer tokens every time they load, stay focused enough for an agent to follow, and keep each piece of guidance in one place, so a fix lands everywhere at once.

## How a skill references another

Write exactly ``Load the `<name>` skill.``, optionally followed by context ("Load the `tdd` skill to build each ticket."). Every supported agent understands that phrase, and the checker can find it. Do not name agent-specific tools, such as Claude Code's Skill tool; reword ported text that does.

## Hard and soft dependencies

Every reference is declared in the referencing skill's frontmatter, as space-separated names under `metadata`:

- `metadata.requires`: **hard**. Without it, the skill fails or produces wrong output.
- `metadata.uses`: **soft**. It sharpens the result, and the skill still works without it. The body says so ("Load the `domain-modeling` skill, if available, ...").

```yaml
metadata:
  requires: "implement code-review"
  uses: "domain-modeling"
```

`npm run check` enforces that every "Load the ..." sentence is declared and every declared name is referenced, that each name exists, and that promoted skills depend only on promoted skills. It also generates the README cross-dependency table, with transitive hard dependencies, because `npx skills add --skill X` installs only X. The plugin routes install every skill, so for them the table is informational.

## Considered options

- **Self-contained, long skills.** Dropped: the same guidance gets copied into several skills, the copies drift, and every load pays for the duplicate tokens.
- **Claude Code's "Call the Skill tool with ..." wording**, as in mattpocock/skills. Dropped: it names a Claude-only tool, and this repo targets several agents.
- **A hand-maintained README dependency list.** Dropped: it goes stale the first time someone forgets it.
