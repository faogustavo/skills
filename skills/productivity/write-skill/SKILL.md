---
name: write-skill
description: Write a new agent skill, or edit or review an existing one, so that agents load it at the right time and follow it the same way each run. Use when the user asks to create, write, edit, improve, shorten, or review a skill or a SKILL.md file.
license: MIT
metadata:
  requires: "grill"
---

# Write a skill

A skill is a folder with a `SKILL.md` file and optional reference files. An agent sees only the name and the description until it loads the skill. Then it reads the body and follows it.

To edit or review a skill, read it and the problem the user sees, then do steps 3 to 6. In the report, also list the lines to cut:

- Lines that repeat other lines.
- Lines that are out of date.
- Lines that tell the agent what it does already.

## 1. Find the need

Load the `grill` skill. Use it to settle these points with the user:

- The one job of the skill.
- The phrases that must load it, and the near-misses that must not.
- The input it starts from and the output it gives.
- The other skills it can use for parts of the job.

Done when you can state the job in one sentence.

## 2. Look at what exists

Search the installed skills and the repo for a skill that does the same job. If one exists, edit it and do not write a second one. Read the repo instructions (`AGENTS.md`, `CLAUDE.md`) for the folder, the naming rules, and the checker.

Done when you know where the skill goes and how the repo checks it.

## 3. Write the frontmatter

- `name`: lowercase letters, digits, and single hyphens. 64 characters maximum. It is the same as the folder name. Use a specific name, not `helper` or `utils`.
- `description`: one clause on what the skill gives, then "Use when ..." with the words a user types. Put the main use first, because some agents cut long descriptions. Add "Not for ..." when a near-miss is likely.
- Do not list the steps in the description. An agent that reads the steps there follows them and does not read the body.
- Keep the description as short as the triggers allow. The limit is 1024 characters.

For any other key, read [references/frontmatter.md](references/frontmatter.md).

Done when the description names the job and every trigger from step 1.

## 4. Write the body

- Give the skill one job. Use other skills for the rest: write ``Load the `<name>` skill.`` Then declare the dependency the way the repo requires.
- Write only what the agent does wrong without the skill. Remove facts it knows and checks it does already.
- Put the most important instructions first. Some agents cut the end of a long file.
- Give exact commands for steps that break easily. For steps that need judgment, give one default and one exception.
- Tell the agent what to do. When a ban is necessary, also state the behavior you want.
- End each step with a condition that the agent can check, such as "Done when ...".
- Use one word for one thing. Define each domain term once.
- Do not write facts that change with time, such as versions or dates.
- Do not name a tool that only one agent has. Name the action, for example "search the repo".
- Keep `SKILL.md` under 500 lines.

Write in plain English. Read [references/plain-english.md](references/plain-english.md) before you write the first sentence.

Done when each line changes what the agent does.

## 5. Move detail out

Keep in `SKILL.md` the material that each run needs. Move material that only some runs need to `references/<topic>.md`. Link each file directly from `SKILL.md`, with the condition to read it ("Read when ..."). Do not link one reference file from another.

If the skill includes scripts, read [references/scripts.md](references/scripts.md).

Done when every reference file has one link and one condition in `SKILL.md`.

## 6. Check the skill

Run the checker of the repo, if it has one. If not, check these points:

1. The name matches the rules in step 3 and the folder name.
2. The description has 1024 characters or fewer.
3. Each linked file exists.
4. The text obeys [references/plain-english.md](references/plain-english.md).

Done when all checks pass.

## 7. Report

Tell the user the files you wrote, the final description, and the dependencies. Give one real prompt that must load the skill, so the user can try it.
