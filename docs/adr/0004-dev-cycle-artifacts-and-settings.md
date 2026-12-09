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

Version 1 tracks work only in local files. A tracker, such as GitHub Issues or Linear, is a vendor, so it is a stack under ADR 0003. Support for a tracker goes in a companion of `dev-workflow`. ADR 0003 allows one parent for each companion, and each dev cycle skill loads `dev-workflow`. Thus a tracker companion loads in each skill of the cycle. `dev-workflow` gets the hook sentence with its first companion.

## External work

Work from a tracker, such as an issue that a product team wrote, always goes through `to-spec` first. `to-spec` maps the item to a spec, checks the claims of the item against the code, and grills only the gaps. Then `to-tickets` splits the spec. `implement` builds only from tickets. It finds the feature of an item by the `Source:` line of the spec. This keeps one path for all work, and the spec stays the place where the team agrees on the scope.

## Commits

The cycle commits the work folder as it goes, on the current branch. The spike commits after each answer, and the spec and the tickets commit at approval. Thus the history shows how the plan changed, and a new session finds each file in a commit. `dev-workflow` owns the one commit question of each session, so a full cycle asks it one time. A prototype that needs the build of the project is kept as a patch in the spike folder, not as a branch.

## Considered options

- **A setup skill that must run first**, as in mattpocock/skills. Dropped: most of its skills stop until setup runs. That is friction for a small project.
- **A separate settings file with a pointer in `AGENTS.md`.** Dropped: one more file and one more read, with no gain for two settings.
- **Agent memory only.** Dropped: only some agents have memory, and it belongs to one user, not to the project.
- **One plan file with checkbox tasks**, as in obra/superpowers and addyosmani/agent-skills. Dropped: parallel workers would all edit one file.
- **Implement directly from an external item**, as in mattpocock/skills. Dropped: the item skips the spec and the ticket split, so the scope check and the parallel-safe tickets are lost.
- **Throwaway `spike/` branches for prototypes**, as in mattpocock/skills. Dropped: in a trial run, the branches ended empty or stacked in one worktree, and the patches in the spike folder held the evidence.
- **A `Files:` line on each ticket for a parallel overlap check.** Dropped: the list is a guess from the ticket text, it goes stale, and tickets collide on shared files that the guess misses, as the implement-spec FAQ of mattpocock/skills reports. A shared file becomes a blocking edge, and the merge rules of `implement` catch the rest. For the same reason, tickets hold no file paths.
- **A `## Commands` section in `tickets/README.md`**, from the commands area of addyosmani/agent-skills. Dropped: it copies what the project docs already state, so it can drift from them, and its labels steer the tickets. `tdd` finds the commands from the project docs in each run. A correct command is worth more tokens than a saved lookup.
- **Technical decisions in the spec**, as in all three upstream repos that have a spec. Dropped: the spec is for the product. Shared decisions in `tickets/README.md` keep the tickets consistent.
