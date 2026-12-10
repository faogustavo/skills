# faogustavo/skills

My personal agent skills for day-to-day development. Each skill follows the open [Agent Skills specification](https://agentskills.io/specification). Thus it works in Claude Code, Codex, GitHub Copilot, Junie, Antigravity, and all other agents that `npx skills` supports.

## Skills

| Bucket | Skill | What it does |
| ------ | ----- | ------------ |
| engineering | [`compose-motion`](./skills/engineering/compose-motion) | Companion of `motion-design`. Adds Jetpack Compose and Compose Multiplatform animation APIs, lifecycle, and cost rules. |
| engineering | [`do-code-review`](./skills/engineering/do-code-review) | Reviews a code change for correctness, spec fit, readability, architecture, security, and performance, then gives a verdict. |
| engineering | [`mobile-security-review`](./skills/engineering/mobile-security-review) | Companion of `do-code-review`. Adds Android and iOS security checks based on OWASP MASVS. |
| engineering | [`motion-design`](./skills/engineering/motion-design) | Writes or reviews UI motion: whether a change moves, its timing, its choreography, and its reduced-motion result. |
| engineering | [`tdd`](./skills/engineering/tdd) | Builds or fixes code test-first with a red-green-refactor loop, at the fastest test level that proves the behavior. |
| productivity | [`grill`](./skills/productivity/grill) | Interviews you one question at a time to stress-test a plan, then confirms a shared restate. |
| productivity | [`write-skill`](./skills/productivity/write-skill) | Writes, edits, or reviews an agent skill so agents load it at the right time and follow it. |
| matt-shims | [`code-review`](./skills/matt-shims/code-review) | Shim. Routes the `code-review` calls of mattpocock/skills to `do-code-review`. |
| matt-shims | [`grilling`](./skills/matt-shims/grilling) | Shim. Routes the `grilling` calls of mattpocock/skills to `grill`. |

Each skill works in all languages and frameworks, unless it names its stack. A companion skill adds material for one stack, such as Kotlin or web security, to a generic skill (see [ADR 0003](./docs/adr/0003-generic-skills-and-companions.md)).

`matt-shims/` holds shims for the workflow of mattpocock/skills (see [Workflow](#workflow-use-mattpocockskills)). `npx skills` shows them as a separate group, **Matt Shims**.

`in-progress/` holds in-progress skills (drafts). Install routes do not offer them until they are promoted.

## Workflow: use mattpocock/skills

This repo has no spec, ticket, or implement skills. For that workflow, we use [mattpocock/skills](https://github.com/mattpocock/skills): `wayfinder`, `to-spec`, `to-tickets`, `implement`, and `implement-spec`. [ADR 0005](./docs/adr/0005-workflow-from-mattpocock-skills.md) gives the reasons.

His chain loads other skills by name. This repo replaces three of them, because ours name no stack or fit our skills better:

| His chain calls | You get | From |
| --------------- | ------- | ---- |
| `tdd` | our `tdd` | the **Faogustavo Skills** group |
| `code-review` | our `do-code-review`, through the `code-review` shim | the **Matt Shims** group |
| `grilling` | our `grill`, through the `grilling` shim | the **Matt Shims** group |

> [!IMPORTANT]
> This works only with `npx skills`. A plugin install gives each skill the prefix `<plugin>:`. Then a call for `code-review` gets the built-in command of the agent, and a call for `tdd` or `grilling` can get the wrong skill. Do not install his `tdd`, `code-review`, or `grilling`, because each name must exist only one time.

To install the workflow, use the same agent and scope for both commands:

```bash
# 1. His workflow skills, without tdd, code-review, and grilling
npx skills@latest add mattpocock/skills -g -a <agent> \
  --skill wayfinder \
  --skill to-spec \
  --skill to-tickets \
  --skill implement \
  --skill implement-spec \
  --skill research \
  --skill domain-modeling \
  --skill prototype \
  --skill setup-matt-pocock-skills

# 2. Our skills, with both groups
npx skills@latest add faogustavo/skills -g -a <agent>
```

Then run `/setup-matt-pocock-skills` one time in each project. It sets the issue tracker that his skills use.

To use our skills without his workflow, skip the **Matt Shims** group in the `npx skills` picker. A run with no picker, such as from an agent, installs all skills. In that case, name the skills:

```bash
npx skills@latest add faogustavo/skills -g -a <agent> \
  --skill compose-motion \
  --skill do-code-review \
  --skill mobile-security-review \
  --skill motion-design \
  --skill tdd \
  --skill grill \
  --skill write-skill
```

**Open item:** his `prototype` skill builds web prototypes, such as an HTML demo file or `.tsx` routes. His `wayfinder` calls it. We keep his skill until it gives a project that is not a web project a web prototype. Then we write a `prototype` shim.

## Cross-dependencies

Skills stay short and load each other (see [ADR 0001](./docs/adr/0001-short-composable-skills.md)). The plugin routes install all skills. Use this section only when you select skills with `npx skills --skill`. In that case, also install each skill in the **Requires** column of that skill's row, or the skill fails. **Optional** skills make the result better but are not necessary.

```bash
npx skills@latest add faogustavo/skills --skill <skill> --skill <required-1> --skill <required-2>
```

<!-- deps:start -->
| Skill | Requires (install these too) | Optional |
| ----- | ---------------------------- | -------- |
| `code-review` | `do-code-review` | none |
| `compose-motion` | `motion-design` | none |
| `grilling` | `grill` | none |
| `mobile-security-review` | `do-code-review` | none |
| `write-skill` | `grill` | `do-code-review` |
<!-- deps:end -->

## Install

Select **one** route for each agent. The plugin route and `npx skills` install the same skills. If you use both, you get each skill two times.

The plugin routes do not install the shims, and they do not work with the workflow of mattpocock/skills. For that workflow, use `npx skills` (see [Workflow](#workflow-use-mattpocockskills)).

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

For automatic updates, add this to `~/.copilot/settings.json` one time:

```json
{
  "extraKnownMarketplaces": {
    "faogustavo": { "source": { "source": "github", "repo": "faogustavo/skills" }, "autoUpdate": true }
  }
}
```

In VS Code, run **Chat: Install Plugin From Source** and enter `https://github.com/faogustavo/skills`.

### Junie, Antigravity, and all other agents (`npx skills`, manual updates)

```bash
npx skills@latest add faogustavo/skills -a <agent>     # junie, antigravity, cursor, opencode, ...; omit -a to choose
npx skills@latest add faogustavo/skills -a <agent> -g  # install for your user instead of this project
npx skills@latest add faogustavo/skills --skill <name> # one skill only
```

`npx skills` also works for Claude Code (`-a claude-code`), Codex (`-a codex`), and Copilot (`-a github-copilot`). Use it if you prefer copies that you can edit, not a plugin.

To update, run `npx skills@latest update`. To get skills that were added after your last install, run `add` again.

### Gemini CLI

```bash
gemini skills install https://github.com/faogustavo/skills.git --path skills/engineering
gemini skills install https://github.com/faogustavo/skills.git --path skills/productivity
gemini skills install https://github.com/faogustavo/skills.git --path skills/matt-shims  # only with the workflow of mattpocock/skills
```

To update, run both commands again.

## Repo layout

```
skills/
  engineering/<name>/SKILL.md    promoted
  productivity/<name>/SKILL.md   promoted
  matt-shims/<name>/SKILL.md     promoted shims, own plugin entry, npx skills only
  in-progress/<name>/SKILL.md    drafts, not offered by install routes
template/                        copy this to start a new skill
docs/adr/                        decisions about how skills are built
docs/GLOSSARY.md                 one word for each repo concept
.claude-plugin/                  plugin + marketplace manifests (Claude Code, Codex, Copilot)
scripts/check-skills.mjs         checker, run in CI
scripts/link-skills.sh           maintainer dev loop
```

## Development

```bash
npm install
npm run check   # check every skill and both manifests
npm run link    # symlink repo skills into Claude Code, ~/.agents/skills and Antigravity
npm run unlink  # remove those symlinks
```

`npm run link` is for work on this repo. On that machine, it replaces both install routes.

The rules for contributors are in [CLAUDE.md](./CLAUDE.md). `AGENTS.md` links to it. Repo text follows the plain-English rules of [ADR 0002](./docs/adr/0002-ste-based-plain-english.md) and the words in [docs/GLOSSARY.md](./docs/GLOSSARY.md).

## Inspiration

These projects inspired the workflow and the writing rules of these skills. Thank you to their authors.

| Project | Author | License |
| ------- | ------ | ------- |
| [mattpocock/skills](https://github.com/mattpocock/skills) | Matt Pocock | MIT |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Addy Osmani | MIT |
| [obra/superpowers](https://github.com/obra/superpowers) | Jesse Vincent | MIT |
| [backnotprop/pstack](https://github.com/backnotprop/pstack) | Lauren Tan | MIT |
| [danyuchn/asd-ste100-skill](https://github.com/danyuchn/asd-ste100-skill) | Dustin Yuchen Teng | MIT |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | Emil Kowalski | MIT |
| [mblode/agent-skills](https://github.com/mblode/agent-skills) | Matthew Blode | MIT |
| [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) | LottieFiles | MIT |
| [chrisbanes/skills](https://github.com/chrisbanes/skills) | Chris Banes | Apache-2.0 |
| [athevon/genjutsu](https://github.com/athevon/genjutsu) | Adrien Thevon | MIT |
| [aldefy/compose-skill](https://github.com/aldefy/compose-skill) | Adit Lal | MIT |

Each project keeps its own license. Files that we copied or adapted from them keep the copyright notice of the source. [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) lists them.

## Recommended tools

These tools work well with the skills in this repo. They are not dependencies.

| Tool | What it does |
| ---- | ------------ |
| [asd-ste100](https://github.com/danyuchn/asd-ste100-skill) | Rewrites text in Simplified Technical English, so that an agent cannot read it in two ways. It also has a linter for the sentence rules. Use it with the writing rules of [ADR 0002](./docs/adr/0002-ste-based-plain-english.md). The repo has the install steps. |

## License

[MIT](./LICENSE). The third-party notices are in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md). A skill that we port from another repo names its source in `metadata.source`. It also has the `LICENSE` of the source in its own folder.
