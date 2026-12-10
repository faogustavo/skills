# Each release has a version, a tag, and a GitHub release

Each release, a hotfix included, has three parts:

1. A new `version` in `.claude-plugin/plugin.json` and in the `matt-shims` entry of `.claude-plugin/marketplace.json`. The two values are equal and follow semver. A hotfix increases the patch number.
2. A `vX.Y.Z` tag on the release commit, pushed to GitHub.
3. A GitHub release for the tag, with a changelog.

A release is complete only when all three parts exist.

The parts serve different users. Plugin installs update only when the version changes. The tag pins the exact commit of the release. The GitHub release tells users what changed. Before this decision, `v0.1.0` had only a tag and a version, so its users had no list of the changes.

## Changelog

The release title is `vX.Y.Z: <short summary>`. The body lists the changes since the last release, grouped by section: "New skills", "Changed skills", and "Removed skills". Use only the sections that have changes. Name each skill and say what changed for its user. End with a "Full changelog" link to the compare view of the two tags. Link the ADRs that the release adds.

## Considered options

- **Version and tag only.** Dropped: users of the plugin routes and of `npx skills` do not read the commit log, so a change in behavior reached them with no notice.
- **A `CHANGELOG.md` file in the repo.** Dropped: `npx skills` installs only the skill folders, so the file does not reach users. The GitHub release keeps the same notes next to the tag, with no file to maintain.
