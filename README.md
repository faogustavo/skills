# faogustavo/skills

My personal agent skills for day-to-day development. Each skill follows the open [Agent Skills spec](https://agentskills.io/specification), so it works in Claude Code, Codex, GitHub Copilot, Junie, Antigravity and any other agent that `npx skills` supports.

## Skills

| Bucket | Skill | What it does |
| ------ | ----- | ------------ |
| productivity | [`grill`](./skills/productivity/grill) | Interviews you one question at a time to stress-test a plan, then confirms a shared restate. |
| productivity | [`write-skill`](./skills/productivity/write-skill) | Writes, edits, or reviews an agent skill so agents load it at the right time and follow it. |

`in-progress/` holds drafts. They are hidden from installers until they are promoted.

## Cross-dependencies

Skills stay short and load each other (see [ADR 0001](./docs/adr/0001-short-composable-skills.md)). The plugin routes install every skill, so this only matters when you pick skills with `npx skills --skill`: also install everything in the skill's **Requires** column, or the skill will fail. **Optional** skills make the result better but are not needed.

```bash
npx skills@latest add faogustavo/skills --skill <skill> --skill <required-1> --skill <required-2>
```

<!-- deps:start -->
| Skill | Requires (install these too) | Optional |
| ----- | ---------------------------- | -------- |
| `write-skill` | `grill` | none |
<!-- deps:end -->

## Install

Pick **one** route per agent. The plugin route and `npx skills` both install the same skills, so using both gives you every skill twice.

### Claude Code (plugin, updates itself)

```bash
claude plugin marketplace add faogustavo/skills
claude plugin install faogustavo-skills@faogustavo
```

### Codex (plugin, updates at startup)

```bash
codex plugin marketplace add faogustavo/skills
codex plugin add faogustavo-skills@faogustavo
```

### GitHub Copilot CLI (plugin)

```bash
copilot plugin marketplace add faogustavo/skills
copilot plugin install faogustavo-skills@faogustavo
```

To get updates automatically, add this once to `~/.copilot/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "faogustavo": { "source": { "source": "github", "repo": "faogustavo/skills" }, "autoUpdate": true }
  }
}
```

In VS Code, run **Chat: Install Plugin From Source** and enter `https://github.com/faogustavo/skills`.

### Junie, Antigravity and every other agent (`npx skills`, manual updates)

```bash
npx skills@latest add faogustavo/skills -a <agent>     # junie, antigravity, cursor, opencode, ...; omit -a to choose
npx skills@latest add faogustavo/skills -a <agent> -g  # install for your user instead of this project
npx skills@latest add faogustavo/skills --skill <name> # one skill only
```

`npx skills` also works for Claude Code (`-a claude-code`), Codex (`-a codex`) and Copilot (`-a github-copilot`) if you prefer editable copies over a plugin.

To update, run `npx skills@latest update`. Re-run `add` to pick up skills added since your last install.

### Gemini CLI

```bash
gemini skills install https://github.com/faogustavo/skills.git --path skills/engineering
gemini skills install https://github.com/faogustavo/skills.git --path skills/productivity
```

Re-run both commands to update.

## Repo layout

```
skills/
  engineering/<name>/SKILL.md    promoted
  productivity/<name>/SKILL.md   promoted
  in-progress/<name>/SKILL.md    drafts, hidden from installers
template/                        copy this to start a new skill
docs/adr/                        decisions about how skills are built
.claude-plugin/                  plugin + marketplace manifests (Claude Code, Codex, Copilot)
scripts/check-skills.mjs         validator, run in CI
scripts/link-skills.sh           maintainer dev loop
```

## Development

```bash
npm install
npm run check   # validate every skill and both manifests
npm run link    # symlink repo skills into Claude Code, ~/.agents/skills and Antigravity
npm run unlink  # remove those symlinks
```

`npm run link` is for working on this repo. It replaces both install routes on that machine.

Authoring rules live in [CLAUDE.md](./CLAUDE.md), which `AGENTS.md` links to.

## Inspiration

These projects inspired the development workflow these skills are built around. Thank you to their authors.

| Project | Author | License |
| ------- | ------ | ------- |
| [mattpocock/skills](https://github.com/mattpocock/skills) | Matt Pocock | MIT |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Addy Osmani | MIT |
| [obra/superpowers](https://github.com/obra/superpowers) | Jesse Vincent | MIT |
| [backnotprop/pstack](https://github.com/backnotprop/pstack) | Lauren Tan | MIT |

All four are MIT licensed. Files copied or adapted from them keep the upstream copyright notice, listed in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## License

[MIT](./LICENSE). Third-party notices are in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md). A skill ported from another repo credits its source in `metadata.source` and ships the upstream `LICENSE` in its own folder.
