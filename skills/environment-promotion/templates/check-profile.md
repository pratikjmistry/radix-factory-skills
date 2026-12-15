# Check profile: the `rf:release` blocks

The architect writes these in `CONSTRAINTS.md` under `## Release checks`, one block per environment. `rf-release` reads them from the main checkout only, so a branch can't change its own release gate.

## Format

````markdown
## Release checks

<!-- rf:release env=dev timeout=900 -->
```sh
build-tests: <task-end command set, or one command that runs it>
smoke: <command that checks the health endpoint and one signed-in page>
```

<!-- rf:release env=staging timeout=1800 -->
```sh
build-tests: ...
smoke: ...
e2e: <end-to-end suite pointed at the deployed URL>
review-findings: <command that fails on an open critical or blocking finding>
security-scan: <code scan> && <dependency audit with an offline database>
migrations-dry-run: <migration bundle applied to a restored copy of the target database>
rollback-rehearsal: <deploy previous, smoke, redeploy>
```

<!-- rf:release env=production timeout=1800 uat=required staging-max-age=7d watch-minutes=15 -->
```sh
build-tests: ...
smoke: ...
e2e: ...
review-findings: ...
security-scan: ...
migrations-dry-run: ...
release-notes: <command that fails when the release notes are missing>
backup: <database backup, verified by a restore into a scratch container>
watch: <command that exits non-zero when a watch criterion is breached>
monitoring-alerts: pending (Stage B) cloud alert rules need the hosted environment
```
````

## Rules

- Exactly one marker per environment: `<!-- rf:release env=<dev|staging|production> timeout=<seconds> -->`, then a `sh` fence.
- One check per line: `<check-name>: <command>`. `#` lines are comments. The command runs from the repository root of the artifact's commit; exit 0 is pass, anything else is fail.
- A check that cannot run on the local environments is written `<check-name>: pending (Stage B) <reason>`. It is always reported pending, never pass.
- Production attributes: `uat=required|not-required` (whether a `uat` approval record is needed), `staging-max-age` (default `7d`), `watch-minutes` (the post-deploy watch window).
- Same artifact, recent staging, UAT and approval are built into `rf-release` for production. Don't write them as commands.
- Check names: `build-tests`, `smoke`, `e2e`, `review-findings`, `security-scan`, `migrations-dry-run`, `rollback-rehearsal`, `release-notes`, `backup`, `watch`, plus any project check the architect adds with a name of its own.
