# Dev cycle files and settings

The dev cycle skills are `to-spike`, `to-spec`, `to-tickets`, `implement`, and `do-ship`. They keep their files as Markdown in one work folder of the project. The `dev-workflow` skill owns the settings, the layout, and the file formats. The other skills load it and do not copy it.

## Settings

A project can set the work folder and parallel work in a `## Dev workflow` section of `AGENTS.md` or `CLAUDE.md`. Each agent reads one of these files in each session, so a skill needs no extra read. The skill writes the section to the file that its agent reads.

These two files belong to agent vendors. The core skills name them as an exception to ADR 0003. Each supported agent reads one of them, and no other file works for all agents.

A missing setting never stops the work. The skill asks the user one time. It offers a folder that the project already uses for specs or plans, and `.scratch/` as the second option. The skill writes the section only when the user asks to save. Otherwise it keeps the answer in a memory note of the agent, if the agent has one. The section always wins over a memory note.

Skills do not edit `.gitignore`. When `.scratch/` is not ignored, the skill tells the user one time.

## Layout

Each effort has its own folder: a spike or a feature. Each question of a spike and each ticket of a feature is its own file. A parallel worker gets one ticket path as its brief, and it changes only its own `Status:` line. One ticket file maps to one issue when a tracker companion exists.

## Spec and tickets

The spec states what the project builds and why. It is a product document. It holds a technical requirement only when the product needs it, such as "works offline". `tickets/README.md` holds each technical decision that two or more tickets use. Each ticket holds its own technical detail.

## Local files first

Version 1 tracks work only in local files. A tracker, such as GitHub Issues or Linear, is a vendor, so it is a stack under ADR 0003. Support for a tracker goes in a companion of the core skills.

## Considered options

- **A setup skill that must run first**, as in mattpocock/skills. Dropped: most of its skills stop until setup runs. That is friction for a small project.
- **A separate settings file with a pointer in `AGENTS.md`.** Dropped: one more file and one more read, with no gain for two settings.
- **Agent memory only.** Dropped: only some agents have memory, and it belongs to one user, not to the project.
- **One plan file with checkbox tasks**, as in obra/superpowers and addyosmani/agent-skills. Dropped: parallel workers would all edit one file.
- **Technical decisions in the spec**, as in all three upstream repos that have a spec. Dropped: the spec is for the product. Shared decisions in `tickets/README.md` keep the tickets consistent.
