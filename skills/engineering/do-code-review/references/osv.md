# Check dependencies against OSV

Read this file when the diff adds or upgrades a dependency, or changes a lockfile. [OSV](https://osv.dev) is an open database of known vulnerabilities. It covers the package ecosystems of most stacks.

## 1. List the changed packages

Read the diff of the manifests and the lockfiles. For each package that the change adds or upgrades, write the ecosystem, the name, and the new version. A lockfile diff also shows the changed transitive packages. Include them.

| Files | OSV ecosystem | Package name |
| ----- | ------------- | ------------ |
| `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, `bun.lock` | `npm` | the package name |
| `requirements.txt`, `poetry.lock`, `Pipfile.lock`, `pdm.lock`, `uv.lock`, `pylock.toml` | `PyPI` | the package name |
| `gradle.lockfile`, `buildscript-gradle.lockfile`, `gradle/verification-metadata.xml`, `pom.xml` | `Maven` | `groupId:artifactId` |
| `go.mod` | `Go` | the module path |
| `Cargo.lock` | `crates.io` | the crate name |
| `Gemfile.lock`, `gems.locked` | `RubyGems` | the gem name |
| `packages.lock.json`, `packages.config`, `deps.json` | `NuGet` | the package ID |
| `composer.lock` | `Packagist` | `vendor/package` |
| `pubspec.lock`, `package_config.json` | `Pub` | the package name |
| `mix.lock` | `Hex` | the package name |
| `conan.lock` | `ConanCenter` | the package name |
| `renv.lock` | `CRAN` | the package name |
| `cabal.project.freeze`, `stack.yaml.lock` | `Hackage` | the package name |
| `Package.resolved` | `SwiftURL` | the Git URL of the package. OSV records often use the form `github.com/owner/repo`. |
| `Podfile.lock` | none | CocoaPods is not in OSV. |

Some ecosystems, such as `Pub` and `SwiftURL`, have few records. A clean result there is weak evidence. Say so in the report.

Do not send the names of private or internal packages to OSV. The query sends each name to a public service. Mark each private package "not checked".

Done when you have a list of the changed public packages, each with an ecosystem and a version.

## 2. Run the OSV script

Write the list from step 1 to a file, one package per line. Separate the three fields with a tab:

```
npm	lodash	4.17.15
Maven	com.squareup.okhttp3:okhttp	4.9.0
```

Run the script from the skill folder:

```
python3 scripts/osv_check.py --input <file>
```

The script queries OSV and prints JSON. Each package has a status: `vulnerable`, `clean`, or `error`. Each vulnerability has its ID, aliases, summary, severity, CVSS vector, fixed versions, and URL. Run `python3 scripts/osv_check.py --help` for the input format. Do not read the source.

- Exit code 0: each query got an answer.
- Exit code 3: some queries failed. Mark those packages "not checked", with the error from the output.
- Exit code 2: the input is wrong. Fix the file and run the script again.

If `python3` is not available, or the agent has no network access, mark each package "not checked".

The script checks only the packages that you give it. A manifest change without a lockfile can also change transitive packages. When you cannot resolve them, list them in "Declined to judge".

Done when each package from step 1 has a status from the script, or a "not checked" reason.

## 3. Label each result

For each vulnerability, read the severity and the fixed versions from the output. For the affected functions, open the URL of the vulnerability. Search the code for calls to the affected functions or features.

- The change adds the vulnerable version, and the severity is critical or high. The code can reach it, or you cannot tell: **Critical:**.
- The change adds the vulnerable version in all other cases: no label (required).
- The vulnerable version was in the base, and the change does not touch it: **FYI**, marked "pre-existing".

Give the fixed version in the finding when OSV lists one. When no fix exists, ask the author for a mitigation or another package. Give the OSV ID and the file and line of the dependency as the evidence.

Done when each vulnerable package has a labeled finding.

## 4. Report the gaps

List each of these packages as "not checked" in "Declined to judge", with the reason:

- A package in an ecosystem that OSV does not cover, such as CocoaPods.
- A private or internal package.
- Each package, when the agent has no network access or OSV does not answer.

Done when each changed package has a finding, a "Cleared" line, or a "not checked" line.
