# Scripts in a skill

Read this file when a skill includes files in `scripts/`.

## When to use a script

Use a script for work that must give the same result each time. Also use a script for steps that break when an agent does them by hand. Examples are a file conversion, a check that counts or parses, and a sequence of commands in a fixed order. Use instructions for work that needs judgment.

An agent that runs a script reads only its output. A script costs less context than the same code written in `SKILL.md`.

## How to write the script

- Make the script run without questions to the user. Read all input from arguments, files, or standard input.
- Add a `--help` option that shows the arguments and an example.
- Write the result to standard output. Use JSON when another step reads the result.
- Write progress and diagnostics to standard error.
- Write short error messages that say what failed and what to do. Do not show a full stack trace.
- Do not assume that a package is installed. Use the standard library, or give the exact version in the command. Name each necessary tool in `compatibility`.
- Use relative paths with forward slashes, starting from the skill folder.
- Keep the output short. Print a summary, not each line of a large result.
- Run each script one time before you ship the skill.

## How to tell the agent about the script

- Give the full command with the interpreter: `bash scripts/check.sh`, `python3 scripts/convert.py`. Some install methods remove the permission to run a file directly.
- Tell the agent to run the script, or to read it as an example. Do not leave the choice open.
- Tell the agent to run `--help` when it needs the arguments. The agent does not need to read the source.
- List each script in `SKILL.md`, with the condition to run it.
- Say what the agent does with the output, and what it does when the script fails.
