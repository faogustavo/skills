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

Version 1 tracks work only in local files. A tracker, such as GitHub Issues or Linear, is a vendor, so it is a stack under ADR 0003. Support for a tracker goes in a companion of `dev-workflow`. ADR 0003 allows one parent for each companion, and each dev cycle skill loads `dev-workflow`. Thus `dev-workflow` has the hook sentence, and a tracker companion loads in each skill of the cycle.

A tracker companion obeys this contract:

- It reads an item and its links, sets a status, adds a link, and adds a comment.
- It changes only the fields that the step names. It keeps the other fields of the item.
- When the tracker does not allow an operation, it fails closed for that write and tells the user.
- It does not invent an ID, a label, an owner, or a priority.

## External work

Work from a tracker, such as an issue that a product team wrote, always goes through `to-spec` first. `to-spec` maps the item to a spec, checks the claims of the item against the code, and grills only the gaps. Then `to-tickets` splits the spec. `implement` builds only from tickets. It finds the feature of an item by the `Source:` line of the spec or the ticket. This keeps one path for all work, and the spec stays the place where the team agrees on the scope.

## Considered options

- **A setup skill that must run first**, as in mattpocock/skills. Dropped: most of its skills stop until setup runs. That is friction for a small project.
- **A separate settings file with a pointer in `AGENTS.md`.** Dropped: one more file and one more read, with no gain for two settings.
- **Agent memory only.** Dropped: only some agents have memory, and it belongs to one user, not to the project.
- **One plan file with checkbox tasks**, as in obra/superpowers and addyosmani/agent-skills. Dropped: parallel workers would all edit one file.
- **Implement directly from an external item**, as in mattpocock/skills. Dropped: the item skips the spec and the ticket split, so the scope check and the parallel-safe tickets are lost.
- **Technical decisions in the spec**, as in all three upstream repos that have a spec. Dropped: the spec is for the product. Shared decisions in `tickets/README.md` keep the tickets consistent.
