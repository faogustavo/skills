---
name: write-skill
description: Write a new agent skill, or edit or review an existing skill. The skill then loads at the right time and gives the same behavior on each run. Use when the user asks to create, write, edit, improve, shorten, or review a skill or a SKILL.md file.
license: MIT
metadata:
  requires: "grill"
  uses: "do-code-review"
---

# Write a skill

A skill is a folder with a `SKILL.md` file and optional reference files. An agent sees only the name and the description until it loads the skill. Then it reads the body and follows it.

To edit or review a skill:

1. Read the skill.
2. Read what the user says about the problem.
3. Do steps 2 to 7.
4. Find three kinds of lines: lines that repeat other lines, lines that are out of date, and lines that state default behavior. In edit mode, remove them. In review mode, list them in the report.

Keep the meaning of each rule that you rewrite. Read "Keep the meaning" in [references/plain-english.md](references/plain-english.md).

## 1. Find the need

Load the `grill` skill. Use it to settle these points with the user:

- The one job of the skill.
- The phrases that must load it, and the near-misses that must not.
- The input it starts from and the output it gives.
- The other skills it can use for parts of the job.

If no user can answer, list the open points and stop.

Done when you wrote the job in one sentence and the user agreed.

## 2. Find existing skills

Search the skill folders that you can read, and the repo, for a skill that does the same job. If one exists, edit it. Do not write a second skill for the same job.

Read the repo instructions (`AGENTS.md`, `CLAUDE.md`) for the folder, the naming rules, and the checker. If the repo gives no folder, ask the user.

Done when you know the folder of the skill and how the repo checks it.

## 3. Write the frontmatter

- `name`: use lowercase letters, digits, and single hyphens, with no hyphen at the start or end. Use 64 characters or fewer. Use the folder name. Use a specific name, not `helper` or `utils`.
- `description`: write one sentence on what the skill does. Then write "Use when ..." with the words that a user types. Put the main use first, because some agents cut long descriptions. Add "Not for ..." when a near-miss is likely.
- Give only the job and the triggers in the description. Do not list the steps. Some agents follow steps in the description and do not read the body.
- Keep the description as short as the triggers allow. The limit is 1024 characters.

For any other key, read [references/frontmatter.md](references/frontmatter.md).

Done when the description names the job and each trigger from step 1.

## 4. Write the body

- Give the skill one job. Use other skills for the rest.
- Keep material for one language, framework, platform, standard, or vendor out of a general skill. Put it in a separate skill that extends the general skill.
- To use another skill, write ``Load the `<name>` skill.``. Declare it in `metadata`:
  - `requires`: the skill fails without it.
  - `uses`: the skill only becomes better with it. Add "if available" to the load sentence.
  - If the repo has a different rule, use the repo rule.
- Write only what the agent does wrong without the skill. Remove facts that the agent knows. Remove checks that the agent does already.
- Put the most important instructions first. Some agents cut the end of a long file.
- Give exact commands for steps that break easily. For steps that need judgment, give one default and one exception.
- Tell the agent what to do. When a ban is necessary, also state the behavior that you want.
- End each step with a condition that the agent can check, such as "Done when ...".
- Use one word for one thing. Define each domain term one time.
- Do not write facts that change with time, such as dates. Exception: a fixed version in a script command.
- Do not name a tool that only one agent has. Name the action, for example "search the repo".
- Keep `SKILL.md` under 500 lines.

Write in plain English. Read [references/plain-english.md](references/plain-english.md) before you write the first sentence.

Done when the file has fewer than 500 lines and each line obeys the list above.

## 5. Move detail to reference files

Keep in `SKILL.md` the material that each run needs. Move material that only some runs need to `references/<topic>.md`. Link each file directly from `SKILL.md`, with the condition to read it ("Read when ..."). Do not link one reference file from another.

If the skill includes scripts, read [references/scripts.md](references/scripts.md).

Done when each reference file has a link and a condition in `SKILL.md`.

## 6. Check the skill

Run the checker of the repo, if it has one. Then check these points:

1. The name obeys the rules in step 3 and is the same as the folder name.
2. The description has 1024 characters or fewer.
3. Each linked file exists.
4. The text obeys the rules in `references/plain-english.md`.

If you wrote or changed a script, review each one:

1. Load the `do-code-review` skill, if available. Use the changed script files as the target.
2. If it is not available, use another code review skill or command that you have.
3. Fix each finding. If you keep a finding, tell the user the reason.
4. If no review is possible, tell the user that the scripts have no review.

Done when all checks pass and each changed script has a review.

## 7. Report

Tell the user the files that you wrote, the final description, and the dependencies. Give the review result of each changed script. Give one real prompt that must load the skill, so that the user can try it. In review mode, report the findings and the lines to remove.

Done when the report has the files, the description, the dependencies, the script reviews, and one prompt.
