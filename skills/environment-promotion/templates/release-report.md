# Release report: [env] [build]

**Environment:** [dev | staging | production] · **Build:** [artifact id] · **Commit:** [sha]
**Requested by:** [pm (slice S-n) | human brief] · **Started:** [time] · **Finished:** [time]
**Result:** [DONE | BLOCKED: reason | ROLLED BACK to build]

## Checks

| Check | Result | Command | Exit | Evidence |
|---|---|---|---|---|
| [check-name] | [pass | fail | pending (Stage B): reason] | [command] | [code or —] | [log path, hash] |

[One row per line `rf-release check` printed. On production that includes the built-in rows `same-artifact`, `staging-recent`, `uat` and `approval`.]

## Production gates

[Production only; the built-in rows are also in the Checks table. Details: same artifact: staging release record path and time. Recent staging: age and limit. UAT: record path or "not required". Approval: record path, approver, time. Otherwise "n/a".]

## Deploy

[rf-release deploy output: driver, previous build, smoke result. "Not run: checks failed" when blocked.]

## Watch and rollback

[Production watch: window, criteria, observed values. On a breach: criterion, value, limit, time, rollback output, smoke after rollback. Otherwise "No breach" or "n/a".]

## Release notes and rollback plan

[Production only: from templates/release-notes.md and templates/rollback-plan.md.]

## Blockers for the pm

[Each failed or pending check that blocks: what it found, quoted from rf-release's output (for a scan: package, version, advisory, severity), and the owner who can fix it; or "None".]
