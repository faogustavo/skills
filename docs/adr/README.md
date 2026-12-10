# Architecture decision records

These records explain how the skills in this repo are built and shipped. Read the related records before a structural change.

## Format

- Write one file for each decision, named `NNNN-slug.md`. Number the files in sequence: `0001`, `0002`, and so on.
- Start with a title. Then give the decision and the reason in a few short paragraphs. Add a "Considered options" section only for a real alternative.
- A record can be one paragraph. It records that a decision was made, and why.
- When a decision changes, write a new record. Name the old approach in its "Considered options" section, with the reason it was dropped. Then delete the old file. Git keeps the history.

## Index

- [0001: Short, composable skills](./0001-short-composable-skills.md)
- [0002: Plain English based on ASD-STE100](./0002-ste-based-plain-english.md)
- [0003: Generic skills and companions](./0003-generic-skills-and-companions.md)
- [0005: Workflow skills come from mattpocock/skills](./0005-workflow-from-mattpocock-skills.md)
- [0006: Each release has a version, a tag, and a GitHub release](./0006-release-version-tag-github-release.md)
