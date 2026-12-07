# Security checks

Read this file when the change touches a trust boundary, authentication, secrets, files, dependencies, or model input. These checks apply to each stack. A companion adds the checks for one stack.

## Threat model first

Before you check controls, think like an attacker for five minutes:

- Find the trust boundaries: requests, uploads, callbacks from other services, third-party responses, model output, and local values that another process can write.
- Name the assets: credentials, personal data, payment data, admin actions, and money movement.
- For each boundary, consider spoofing, tampering, repudiation, information disclosure, denial of service, and elevation of privilege.
- Write abuse cases next to the use cases. Ask "how can someone misuse this?"

## Secrets

- Check that the diff adds no secret. Search the diff for words such as `password`, `secret`, `api_key`, and `token`. Report the file names, never the values.
- Check that the ignore file of version control covers local secret files and key files.
- Check that example configuration files contain placeholder values, not real secrets.

## Authentication

- Check that passwords are hashed with a slow, salted algorithm made for passwords. A general hash function is not sufficient.
- Check that sessions expire.
- Check that login attempts have a rate limit.
- Check that password reset tokens expire soon and work only one time.
- Check that sensitive operations can require a second factor, when the product needs it.
- Consider an account lockout after repeated failures, with a notice to the user.

## Authorization

- Check that each protected entry point checks authentication.
- Check that each access to a resource checks ownership or role. This stops access to another user's object by its ID.
- Check that admin entry points check the admin role.
- Check that each access key has the smallest set of permissions that it needs.
- Check that the code checks the signature, the expiry, and the issuer of each token.

## Input validation

- Check that the code validates all input at the system boundary.
- Check that validation uses allowlists, not denylists.
- Check that strings have length limits and numbers have range limits.
- Check that the code parses formats such as email addresses, URLs, and dates with a tested library.
- Check that uploads have a type limit, a size limit, and a check of their content.
- Check that queries use parameters, not string concatenation.
- Check that output is encoded for the place where it goes.
- Check that the code validates a URL before it redirects to it.
- Check that fetches of URLs on the server side use an allowlist and block private and reserved addresses.

## Destructive file operations

Some code deletes, moves, or overwrites a path that comes from data. Check these points:

1. The code resolves symbolic links before it checks the path.
2. The resolved path is inside an allowlisted root, and it is not the root itself.
3. The code reads proof of ownership before the operation, and the expected owner comes from authenticated state.

The result of these checks is a candidate, not an authorization. A marker file inside the root proves nothing if an untrusted process can write there. Between the check and the operation, another process can swap a parent folder. Where that is possible, the code must use a file handle. The handle must not follow links, and it must stay below the root.

## Data protection

- Check that responses do not include sensitive fields, such as password hashes or reset tokens.
- Check that logs do not contain passwords, tokens, or full card numbers.
- Check that personal data is encrypted at rest, when a regulation requires it.
- Check that all external communication uses an encrypted transport.
- Check that backups are encrypted.
- Check that personal data is classified and minimized.
- Check that personal data has a stated purpose, a retention limit, and a working deletion path. The deletion path includes backups, caches, and indexes.
- Check that data export and deletion requests work, where the law requires them. Data sharing with third parties needs consent and an agreement.

## Dependency security

- Check that each install root has one committed lockfile. The build must never rewrite it.
- Check that the build installs from the lockfile in a mode that does not change it.
- Check that install scripts of new dependencies are blocked before they run for the first time. Approve each one only after you read its source.
- Check that each high or critical audit finding is triaged for reachability. A deferral needs a reason and a review date.
- Check that a forced automatic fix of audit findings did not happen without a review of its diff and changelog.
- Check registry signatures or provenance, where the package manager supports them.
- Check new dependencies for owner, maintenance, release age, provenance, transitive dependencies, and names that copy a popular package.

An audit command finds known advisories only. It does not find a package that became malicious today.

## Model input and output

For a feature that calls a language model, check these points:

- The code treats model output as untrusted. Model output never goes into an evaluation, a query, a command, rendered markup, or a file path without checks.
- The code assumes prompt injection. It enforces permissions in code, not in the system prompt.
- Secrets, data of other tenants, and the full system prompt stay out of the context window.
- Each tool of an agent has a small scope. Destructive or permanent actions need a confirmation.
- Tokens, request rate, and the depth of loops and recursion have limits.
- Models, datasets, and plugins get the same review as other dependencies.
- Retrieval data is separated for each tenant and checked before it is indexed.
- The code filters model output for secrets and personal data before the user sees it.
- Answers that matter cite their sources. A person checks critical claims and decisions with high impact.

## Error handling

- Check that an error response gives a generic message and a code. It must not show a stack trace, a query, or other internal details.
- Check that the code fails closed: when a check fails or throws, access is denied.
- Check that each error path is handled.
- Check that security events are logged and can raise an alert, without secrets in the log.
