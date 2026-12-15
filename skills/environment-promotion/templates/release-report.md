# Release report: [env] [build]

**Environment:** [dev | staging | production] · **Build:** [artifact id] · **Commit:** [sha]
**Requested by:** [pm (slice S-n) | human brief] · **Started:** [time] · **Finished:** [time]
**Result:** [DONE | BLOCKED: reason | ROLLED BACK to build]

## Checks

| Check | Result | Command | Exit | Evidence |
|---|---|---|---|---|
| [check-name] | [pass | fail | pending (Stage B): reason] | [command] | [code or —] | [log path, hash] |

## Production gates

[Production only. Same artifact: staging release record path and time. Recent staging: age and limit. UAT: record path or "not required". Approval: record path, approver, time. Otherwise "n/a".]

## Deploy

[rf-release deploy output: driver, previous build, smoke result. "Not run: checks failed" when blocked.]

## Watch and rollback

[Production watch: window, criteria, observed values. On a breach: criterion, value, limit, time, rollback output, smoke after rollback. Otherwise "No breach" or "n/a".]

## Release notes and rollback plan

[Production only: from templates/release-notes.md and templates/rollback-plan.md.]

## Blockers for the pm

[Each failed or pending check that blocks, with the owner who can fix it; or "None".]
