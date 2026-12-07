# Frontmatter keys

Read this file when a skill needs a frontmatter key other than `name` and `description`.

## Keys in the open specification

The Agent Skills specification (https://agentskills.io/specification) has six keys.

| Key | Use | Limit |
| --- | --- | --- |
| `name` | The skill identifier. It is the same as the folder name. | 64 characters, lowercase letters, digits, single hyphens, no hyphen at the start or end |
| `description` | What the skill gives and when to load it. | 1024 characters |
| `license` | A license name, or the name of a license file in the folder. | None |
| `compatibility` | Environment requirements, for example a necessary tool or agent. Most skills do not need it. | 500 characters |
| `metadata` | Extra data as string keys and string values. | Values are strings |
| `allowed-tools` | Experimental. Tools that the agent can use without a prompt. Support is different in each agent. | None |

All agents read `name` and `description`. Write both. Some agents document only these two keys. Some services reject a key that is not in this table. Use other keys only when the user needs them.

## YAML

- Put quotes around a value that contains `: ` or starts with a special character.
- Put quotes around `metadata` values that look like booleans or numbers: `internal: "true"`.
- The `---` line must be the first line of the file.
- Do not use tabs. Save the file as UTF-8.
- Do not use XML tags in `name` or `description`. Do not use the words `anthropic` or `claude` in `name`. The Anthropic platform rejects them.

## Keys for one agent

This section names agents and their files, because the keys belong to one agent. Some agents read more keys. Other agents ignore these keys, or reject them. Use one only when the skill must work in that agent. Then say so in `compatibility`.

- Claude Code: `disable-model-invocation: true` removes the skill from automatic loading. Only the user can load it, with `/<name>`. Use it for a skill with side effects, such as a deploy or a commit. claude.ai and the Claude Skills API reject this key.
- Codex: the file `agents/openai.yaml` holds settings that only Codex reads.
  - `interface` sets display data, such as `display_name` and `short_description` (25 to 64 characters).
  - `policy.allow_implicit_invocation: false` stops automatic loading. The user can still load the skill by name.

To stop automatic loading in Claude Code and in Codex, set both `disable-model-invocation: true` and `policy.allow_implicit_invocation: false`. With only one setting, the two agents load the skill in different ways. Other agents do not document these keys.
