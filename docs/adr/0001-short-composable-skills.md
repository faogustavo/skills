# Short, composable skills

Each skill does one job, in as few lines as possible. A workflow skill loads other skills and does not copy their content. For example, `implement-spec` loads `implement`, and `implement` loads `tdd`. The repo has one copy of `tdd`, and each workflow that needs it loads that copy.

Short skills use fewer tokens each time an agent loads them. They are focused enough for an agent to follow. Each piece of guidance is in one place, so one fix changes it everywhere.

## How a skill loads another

Write ``Load the `<name>` skill`` exactly. Text can follow the skill name, for example: "Load the `tdd` skill to build each ticket." All supported agents understand this sentence, and the checker can find it. Do not name a tool that only one agent has, such as the Skill tool of Claude Code. When you port text that names such a tool, change the text.

## Hard and soft dependencies

A skill declares each skill that it loads in its own frontmatter. The names go under `metadata`, separated by spaces:

- `metadata.requires`: a **hard** dependency. Without it, the skill fails or gives wrong output.
- `metadata.uses`: a **soft** dependency. It makes the result better, and the skill works without it. The body says this: "Load the `domain-modeling` skill, if available, ...".

```yaml
metadata:
  requires: "implement code-review"
  uses: "domain-modeling"
```

`npm run check` makes sure of these points:

- Each "Load the ..." sentence has a declaration, and each declared name has a "Load the ..." sentence.
- Each name is a skill in this repo.
- A promoted skill depends only on promoted skills.

The checker also writes the cross-dependency table in `README.md`. The table includes hard dependencies of hard dependencies, because `npx skills add --skill X` installs only X. The plugin routes install all skills, so for them the table is only information.

## Considered options

- **Long skills that contain everything.** Dropped: several skills get copies of the same guidance, the copies become different over time, and each load pays for the extra tokens.
- **The wording "Call the Skill tool with ..."** from mattpocock/skills. Dropped: it names a tool that only Claude Code has, and this repo supports several agents.
- **A README dependency list that people update by hand.** Dropped: it becomes wrong the first time someone forgets to update it.
