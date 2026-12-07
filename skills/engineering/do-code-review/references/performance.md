# Performance checks

Read this file when the change touches a hot path, a cache, a data store, or a list that grows. These checks apply to each stack. A companion adds the checks for one stack.

Measure before you claim a performance problem. A finding with a number is stronger than a guess.

## Work that grows with the data

- Flag one call to a data store or service for each item of a list. Use one batch call or a join.
- Flag reads with no limit. Use pagination and a maximum page size.
- Flag a loop of single calls where a bulk operation exists.
- Flag heavy computation on the path that answers a request or a user action. Move it out of that path.
- Flag large objects that the code creates on a hot path.
- Flag resources that the code opens and does not close: connections, listeners, timers, and file handles.

## Caches

Cache patterns:

| Pattern | How it works | Use when | Risk |
| ------- | ------------ | -------- | ---- |
| Cache-aside | The code reads the cache. On a miss, it reads the origin and fills the cache. | The default. Many reads, and a slow first read is acceptable. | Each miss reaches the origin, so hot keys need stampede protection. |
| Read-through | The cache loads from the origin on a miss. | The load path must be in one place. | A slow origin looks like a slow cache. |
| Write-through | Each write goes to the cache and the origin together. | Reads must never see a stale value after a write. | Each write is slower. |
| Write-behind | Each write goes to the cache. The origin gets the write later. | Many writes, and the origin is the bottleneck. | Data is lost if the cache fails before the write reaches the origin. |

Check these points for each cache in the change:

- The cached call was measured as slow. A cache on a fast call adds a step and gives nothing.
- The data is read much more often than it is written.
- The cache key includes each input that changes the result: tenant, user, locale, permissions, and feature flags.
- No data for one user is in the cache under a key that does not identify the user.
- The cache uses one invalidation strategy: a time limit, an event, or versioned keys. It does not mix them by accident.
- The accepted staleness is written down.
- Hot keys have stampede protection. When a hot key expires, one caller loads the value and the other callers wait for that result.
- The cache stores "not found" results with a shorter time limit than other results. The time limit is short, so a new record appears soon. The cache never stores an error of the origin as "not found".
- The cache has an eviction policy and a memory limit. A cache with no limit is a memory leak.
- Somebody monitors the hit rate. A cache with a low hit rate is only overhead.
- The cache holds no value where staleness is a bug. Examples are a balance, a permission, or stock at checkout.

## Common anti-patterns

| Anti-pattern | Impact | Fix |
| ------------ | ------ | --- |
| One call for each item | The load grows with the list. | A batch call or a join. |
| A read with no limit | The process uses all memory, or the call times out. | Pagination and a limit. |
| A cache key without the user | One user sees the data of another user. | Put tenant, user, locale, and permissions in the key. |
| A cache with no limit | Memory grows until the process fails. | An eviction policy and a memory limit. |
| A stampede on a hot key | The origin gets all concurrent calls when the key expires. | Let one caller load the value, or serve the stale value during the reload. |
| Blocking work on the user's path | The interface or the request stops. | Split the work into small parts, or move it to the background. |
| A memory leak | Memory grows until the process fails. | Close listeners, timers, and references. |
