# Dependency review

Read this file when the change adds, removes, or upgrades a dependency, or changes a lockfile. Each dependency is a liability. Prefer the standard library and the existing utilities of the project.

## A new dependency

Before you accept a new dependency, check these points:

1. The existing stack of the project cannot do the same job. Often it can.
2. The size of the dependency is acceptable for the product.
3. The project is maintained. Look at the date of the last commit and at the open issues.
4. The package has no known vulnerability. Use the project's audit command and the OSV check.
5. The license is compatible with the project.

## An upgrade

An upgrade is a change of behavior that the author did not write. Review it like other code:

1. Read the changelog, not only the version number. A maintainer can break the semver promise, so a patch can change behavior. For a major upgrade, read the migration notes and find what breaks.
2. Upgrade one dependency in each change, or a small group of related ones. When a bulk upgrade breaks the build, nobody knows which package caused it.
3. Let the tests decide. The suite must pass before and after the upgrade. If tests around the behavior of the dependency are thin, write that gap as a finding. Add a test first.
4. Review the transitive changes. Read the diff of the lockfile, not only the diff of the manifest. One direct upgrade can change many indirect packages.
5. Keep the lockfile correct. Commit it, review its diff, and never edit it by hand. The lockfile decides what ships.

## Red flags

- A bulk "upgrade all dependencies" change with no changelog review and no isolation for each package.
- A lockfile that somebody edited by hand, did not commit, or merged without a review of its diff.
- An upgrade that the author accepted only because it installed.
