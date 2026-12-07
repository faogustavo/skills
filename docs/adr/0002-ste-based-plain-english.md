# Plain English based on ASD-STE100

All text in this repo follows writing rules that come from ASD-STE100, Simplified Technical English. STE was made for readers who cannot ask the writer a question. An agent that reads a skill is that kind of reader. A sentence with two possible meanings gives two possible behaviors.

## Two modes

- **Strict** applies to text that an agent reads and obeys: `SKILL.md` files, their reference files, and `CLAUDE.md`. All rules apply.
- **Light** applies to text for people: `README.md`, the ADRs, the glossary, and `THIRD_PARTY_NOTICES.md`. The sentence rules apply. The word rules are advice.

License texts and code are not in scope.

## Where the rules are

- `CLAUDE.md` has the short list that contributors and agents use in this repo.
- [`skills/productivity/write-skill/references/plain-english.md`](../../skills/productivity/write-skill/references/plain-english.md) has the full rules. It is part of a skill, so people who install `write-skill` get the rules too.
- [`docs/GLOSSARY.md`](../GLOSSARY.md) gives one word for each repo concept. The STE word rule ("one word, one meaning") needs that list to be useful.

The rules use the STE rule categories in our own words. They do not include the STE word list. We did not copy it.

## Considered options

- **Port the asd-ste100 skill** (danyuchn/asd-ste100-skill) as a separate skill that `write-skill` requires. Not done: it adds a third skill and one more dependency for `--skill` installs. A short reference file does the same work.
- **Run its linter in CI.** Not done for now: the script is large, and this repo would have to maintain it. We can add it later if the text starts to drift.
- **No writing rules.** Not done: agents follow text literally, and unclear sentences give different behavior on each run.
