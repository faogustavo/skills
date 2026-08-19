# Updating this fork

This repo is a **fork of [mattpocock/skills](https://github.com/mattpocock/skills)**,
adapted from TypeScript/web to **mobile, Kotlin Multiplatform first**. Upstream owns the
skills; we own the translation.

The adaptations live as **ordinary commits on top of `upstream/main`**, and syncing is a
**rebase**, not a merge. That keeps `main` reading as "upstream, plus our adaptations on
top" and keeps the KMP work reviewable as a distinct set of commits. It also means every
sync **replays** those commits against the new base, so the same conflicts can resurface.
That is the trade we accepted; this file exists so replaying them is mechanical.

Unlike the downstream Touchlab plugin, this fork ships **unnamespaced**: the plugin is
still called `mattpocock-skills`, commands are still `/to-spec` (not `/touchlab:to-spec`),
and no skill is renamed. There is no namespacing pass to re-apply here.

## Sync with upstream

One-time, if `git remote -v` doesn't list it:

```
git remote add upstream https://github.com/mattpocock/skills.git
```

Then, with a clean working tree:

```
git fetch upstream
git branch -f backup-pre-rebase main     # safety net; `git reset --hard backup-pre-rebase` undoes everything
git rebase upstream/main
```

Resolve the conflicts by the rules below, then work [After every sync](#after-every-sync)
and [Verify the sync](#verify-the-sync) before pushing. A rebase that resolves cleanly
can still leave TypeScript samples in a Kotlin fork, skill lists naming skills that no
longer exist, prose that violates upstream's house style, and adaptations that quietly
went missing in the replay.

Pushing rewrites history, so it needs a force:

```
git push --force-with-lease
```

`--force-with-lease`, never a bare `--force`: it refuses if `origin/main` moved since you
last fetched.

## Conflict rules

During a **rebase**, `HEAD` / "ours" is **upstream**, and the `>>>>>>>` side is **our
commit being replayed**. This is the reverse of a merge; read the markers carefully.

1. **Our Kotlin/KMP content wins over upstream's web content.** If upstream reworks a
   sample or a passage we already translated, keep ours. If upstream's change carries a
   *pedagogical* point rather than a cosmetic one, port that point into the Kotlin
   version by hand. Never take the TypeScript/web version back in.
2. **Upstream's wording and punctuation win where the content is the same.** Skill
   mechanics, ritual steps, structural rewrites and house style are upstream's to own.
   The common shape of a conflict is "upstream rephrased a line we had also translated":
   resolve it as **our content in upstream's phrasing**, not as a choice between the two
   sides.
3. **Deleted skills stay deleted.** A rebase resurrects them as modify/delete conflicts.
   Re-delete (`git rm -r <path>`) and check the bucket `README.md`. See
   [Deletions](#deletions).
4. **`docs/`, `CHANGELOG.md`, `.agents/`, `CONTEXT.md` and `agents/openai.yaml` are
   upstream's.** Take theirs wholesale. See
   [Deliberately not adapted](#deliberately-not-adapted).

## After every sync

### 1. No em-dashes

Upstream removed every em-dash from the repo (PR #905) and now writes `:`, `;`, `,` or
parentheses instead. Our KMP prose predates that rule, so **every replayed adaptation
commit reintroduces em-dashes** in the lines it touches, including inside code samples
and `@Preview` names.

```
grep -rn '—' --include='*.md' --include='*.sh' --include='*.yaml' . | grep -v '^./.git/' | grep -v '^./CHANGELOG.md'
```

Expect output on most syncs. Fix each by hand: the right replacement depends on the
sentence, so there is no safe sed. `CHANGELOG.md` is excluded because upstream
deliberately kept its em-dashes.

### 2. No TypeScript/JavaScript samples in the shipped skills

The shipped skills contain **no** TS/JS fences, so any hit is new upstream material:

```
python3 - <<'PY'
import json, re, os
d = json.load(open('.claude-plugin/plugin.json'))
web = {'ts','typescript','js','javascript','tsx','jsx','vue','svelte'}
found = 0
for p in d['skills']:
    for root, _, files in os.walk(p):
        for f in sorted(files):
            if not f.endswith('.md'): continue
            fp = os.path.join(root, f)
            for i, line in enumerate(open(fp), 1):
                m = re.match(r'```([a-zA-Z0-9+#-]+)', line)
                if m and m.group(1).lower() in web:
                    print(f'{fp}:{i}  {m.group(1)}'); found += 1
print('--- clean' if not found else f'--- {found} web samples to convert')
PY
```

Fence languages are the reliable signal, not the only one. Also skim the sync's prose
diff for untagged fences and web framing that slipped into the text:

```
git diff <pre-rebase-sha>..HEAD -- skills/ | grep -E '^\+' | grep -iE 'npm |pnpm|node_modules|package\.json|\breact\b|vitest|jest|tsconfig'
```

Anything found goes through [Kotlin sample conversion](#kotlin-sample-conversion).

### 3. Re-delete resurrected skills

Check [Deletions](#deletions) against the tree, and confirm the bucket `README.md`s no
longer list them:

```
grep -rn 'migrate-to-shoehorn\|scaffold-exercises\|setup-pre-commit\|setup-ts-deep-modules' --include='*.md' --include='*.json' . | grep -v '^./.git/' | grep -v '^./CHANGELOG.md'
```

The only expected hit is `docs/engineering/codebase-design.md`, which mentions
`setup-ts-deep-modules` in a paragraph of upstream discourse. That is knowingly left
alone (rule 4).

### 4. New upstream skills

A sync can add skills that never went through the KMP pass:

```
git diff --name-status <pre-rebase-sha>..upstream/main -- skills/ | grep '^A'
```

Anything new gets read for web assumptions and, if promoted, an entry in `README.md` and
the bucket `README.md`.

### 5. Validate and relink

```
claude plugin validate . --strict
./scripts/link-skills.sh
```

`validate` catches a `plugin.json` `skills` entry pointing at a folder a deletion
removed. `link-skills.sh` re-points `~/.claude/skills` and `~/.agents/skills` at the
current tree; run it after any add, remove, or rename.

### 6. Every SKILL.md frontmatter still parses as YAML

`claude plugin validate` does **not** catch this, and a skill whose frontmatter fails to
parse is silently skipped by installers rather than reported as broken.

```
python3 - <<'PY'
import re, os
bad = []
for root, _, files in os.walk('skills'):
    for f in files:
        if f != 'SKILL.md': continue
        fp = os.path.join(root, f)
        m = re.match(r'^---\n(.*?)\n---\n', open(fp).read(), re.S)
        if not m:
            bad.append((fp, 'no frontmatter')); continue
        for line in m.group(1).split('\n'):
            mm = re.match(r'^(\w[\w-]*): (?!["\'|>])(.*)$', line)
            if mm and ': ' in mm.group(2):
                bad.append((fp, f'unquoted "{mm.group(1)}" contains ": "'))
for fp, e in sorted(bad): print(f'{fp}\n    {e}')
print(f'--- {len(bad)} broken' if bad else '--- all frontmatter parses')
PY
```

See [Local fixes we carry](#local-fixes-we-carry) for why this recurs.

## Verify the sync

The checklist above catches what a sync *added*. This catches what it silently *lost*,
which conflict resolution does not surface: a resolved file has no markers left to tell
you a sentence went missing.

The check works because the adaptation is expressible as a diff against its own base,
both before and after the rebase:

```
git diff <old-upstream-base> <pre-rebase-tip>    # the adaptation, as authored
git diff <new-upstream-base> <replayed-tip>      # the adaptation, as replayed
```

Every *semantic* change in the first must have a counterpart in the second. Do it per
file rather than eyeballing the whole diff. A useful first signal: `--stat` on both
should produce the same file list and the same per-file line counts. Differences that
are purely the punctuation rewrite are expected; what you are hunting is meaning that
vanished, a dropped bullet, a Kotlin idiom that reverted to a TypeScript one, a KMP
caveat that no longer appears.

Then run it in reverse, which is the failure the conflict rules make easy to commit.
Rule 1 says our content wins, and applied carelessly it also discards a genuine upstream
*improvement* that happened to sit in the same hunk. For each conflicted file:

```
git diff <old-upstream-base> <new-upstream-base> -- <file>   # what upstream changed
git show HEAD:<file>                                          # what we ended up with
```

Upstream's substantive changes, the ones that are not punctuation, must be present.
Upstream *deletions* count: a paragraph they removed must stay removed, not get restored
from our older text.

This is a good subagent task. It is mechanical, read-only, and wants a fresh reader
rather than the person who just made the resolutions. Give it the five reference SHAs in
a table, the conflicted-file list, and one known-good example to calibrate on.

### What this does not prove

It proves nothing was lost **in transit**. It cannot tell you the translation was right
to begin with: if a sample was mistranslated in the original adaptation commit, both
sides of the comparison carry the same mistake and the check reports clean. Judging the
translation itself is [Kotlin sample conversion](#kotlin-sample-conversion), and it needs
the user.

## Kotlin sample conversion

This fork targets Kotlin and KMP work. Upstream is TypeScript/web-first, so its samples
arrive in TS/JS and its prose reaches for web framing. Converting those is the whole
value of the fork, and **it is done together with the user, never silently.**

A sample is teaching material. Translating it is not a syntax exercise: the idiomatic
Kotlin equivalent of a TS pattern is often a *different* pattern, and picking the wrong
one teaches the wrong lesson. Judgement calls that need the user:

- which Kotlin/KMP idiom carries the point (coroutines vs. callbacks, sealed interface
  vs. union, `expect`/`actual` vs. interface, data class vs. builder),
- whether the sample belongs in `commonMain` or a platform source set,
- whether the point survives translation at all. A sample about a web-only concern may
  need replacing with a mobile equivalent rather than translating.

So: find the new samples, propose a translation for each, and confirm it before
committing. Do not batch-convert unattended.

## Deletions

Skills removed as inherently TypeScript-only, to be re-deleted whenever a sync
resurrects them:

- `skills/misc/migrate-to-shoehorn`
- `skills/misc/scaffold-exercises`
- `skills/misc/setup-pre-commit`
- `skills/in-progress/setup-ts-deep-modules`

All four lived in non-promoted buckets, so none appear in `plugin.json`'s `skills` array
and no docs page had to go with them. Only the bucket `README.md` entries needed removing.

## Local fixes we carry

Divergences from upstream that are bug fixes rather than adaptations. Unlike the KMP
work, we would rather **not** carry these: each one should be sent upstream, and dropped
from here once upstream takes it.

### Quoted `description:` values in frontmatter

Upstream's em-dash removal (PR #905) rewrote ` — ` as `: ` inside unquoted YAML
`description:` values. That makes the value an invalid nested mapping, and a strict YAML
parser rejects the whole file. `js-yaml`, which `skills.sh` uses, reports:

```
YAML parse error: Nested mappings are not allowed in compact mappings
```

The installer then **skips the skill silently** rather than failing loudly, so the skill
simply never installs. Six skills were affected: `code-review`, `setup-matt-pocock-skills`,
`to-spec`, `wait-what`, `writing-fragments`, `writing-shape`.

The fix is to double-quote the value, preserving upstream's exact wording:

```yaml
description: "Stop. That last message did not land: re-pitch it."
```

Escape any inner `"` as `\"` (only `code-review` needs this). Keep the wording identical
to upstream so the only diff is the quoting; that keeps the conflict to one line.

**This regresses on every sync** until upstream fixes it, because upstream keeps shipping
the unquoted form. Step 6 of the checklist catches it. Note that `claude plugin validate
--strict` passes on the broken files, so it is not a substitute for that step.

## Deliberately not adapted

- **`docs/`** is upstream's human-facing product prose. It churns on nearly every
  release, nothing at runtime reads it, and adapting it would buy a conflict on every
  sync for no behaviour. It still describes the web-flavoured versions of some skills.
- **`CHANGELOG.md`**, **`.changeset/`** and **`CONTEXT.md`** are upstream's release
  record. Take theirs.
- **`.agents/`** and the root **`CLAUDE.md`** describe invariants for *upstream's* repo
  (keeping `docs/` in sync, bucket `README.md` rules). Claude Code loads `CLAUDE.md` when
  working here, so treat it as upstream context; the rules for syncing this fork are in
  this file.
- **`agents/openai.yaml`** per-skill files carry Codex display names. We ship as a Claude
  Code plugin and nothing here reads them.

What **is** adapted: `skills/**/*.md` (the skill bodies and everything a skill loads),
plus the skill-list lines in the top-level `README.md` and the bucket `README.md`s.
