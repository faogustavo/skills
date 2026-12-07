# Frontmatter keys

Read this file when a skill needs a frontmatter key other than `name` and `description`.

## Keys in the open specification

The Agent Skills specification (https://agentskills.io/specification) has six keys.

| Key | Use | Limit |
| --- | --- | --- |
| `name` | The skill identifier. It is the same as the folder name. | 64 characters, lowercase letters, digits, single hyphens |
| `description` | What the skill gives and when to load it. | 1024 characters |
| `license` | A license name, or the name of a license file in the folder. | None |
| `compatibility` | Environment requirements, for example a necessary tool or agent. Most skills do not need it. | 500 characters |
| `metadata` | Extra data as string keys and string values. | Values are strings |
| `allowed-tools` | Tools that the agent can use without a prompt. Support is different in each agent. | Experimental |

All agents read `name` and `description`. Some agents document only these two keys. Some services reject a key that is not in this table. Use other keys only when the user needs them.

## YAML

- Put quotes around a value that contains `: ` or starts with a special character.
- Put quotes around `metadata` values that look like booleans or numbers: `internal: "true"`.
- The `---` line must be the first line of the file.

## Keys for one agent

Some agents read more keys. Other agents ignore these keys, or reject them. Use one only when the skill must work in that agent. Then say so in `compatibility`.

- Claude Code: `disable-model-invocation: true` removes the skill from automatic loading. Only the user can start it, with `/<name>`. Use it for a skill with side effects, such as a deploy or a commit.
- Codex: the file `agents/openai.yaml` holds settings that only Codex reads.
  - `interface` sets the display name and a short description (25 to 64 characters) for the skill list.
  - `policy.allow_implicit_invocation: false` stops automatic loading. The user can still start the skill by name.

To make a skill load only when the user asks for it, set both `disable-model-invocation: true` and `policy.allow_implicit_invocation: false`. One setting without the other gives different behavior in Claude Code and in Codex.
