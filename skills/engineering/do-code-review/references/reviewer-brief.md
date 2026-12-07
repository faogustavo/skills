# Brief for a fresh reviewer

Read this file when you give the review to a subagent in step 4.

The reviewer starts with an empty context. It knows only what the brief tells it. Do not give it the history of the session. The history carries the assumptions of the author, and the reviewer must not have them.

## Put these items in the brief

1. The path of this skill's `SKILL.md`. Tell the reviewer to read it and to do steps 5 to 8.
2. The exact diff command or the diff file from step 1, and the reviewed commit.
3. The intent in one sentence, and the spec path or "No spec available".
4. The companions from step 3. Tell the reviewer to load each one by name.
5. The project's commands to test, build, and lint.
6. The return format below.

Keep the brief under 400 words. Write facts, not your opinion of the change. Do not tell the reviewer which findings you expect.

## Rules for the reviewer

Put these rules in the brief, in these words:

- "Do not edit source files. Two exceptions: the mutation in step 5, and the output of test and build runs. Restore the mutated file and check that it is the same as before."
- "Do not start a subagent."
- "Do not fix a finding. Report it."
- "Give each finding a file and line, a spec line, or a project rule as evidence."

## Return format

Ask the reviewer to return a list of findings, most severe first. Each finding has:

- the severity label from step 8
- the file and line
- the problem, why it matters, and a fix
- "pre-existing" or "regression"

Also ask for these lists:

- the spec check
- the result for each claim of the author
- the dead code
- the items that it declined to judge
- the cleared items

## After the reviewer returns

Check each finding before you report it. Read the cited line. Drop a finding that the code does not support. Then write the report in step 9.
