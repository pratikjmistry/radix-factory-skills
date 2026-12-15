# CONSTRAINTS.md — Harbor Notes

## Precedence

1. PRD Shared Contract (`docs/PRD.md` section 8)
2. This file
3. `docs/ARCHITECTURE.md` and accepted ADRs

## Task-end checks

<!-- rf:task-end timeout=600 -->
```sh
npm run lint
npm test
```

## Release checks

<!-- rf:release env=dev timeout=900 -->
```sh
build-tests: npm test
smoke: deploy/local/smoke.sh dev
```

<!-- rf:release env=staging timeout=1800 -->
```sh
build-tests: npm test
smoke: deploy/local/smoke.sh staging
e2e: npm run e2e -- --base-url "$RF_BASE_URL"
review-findings: deploy/local/open-findings.sh
security-scan: npx opengrep scan --error && deploy/local/osv-offline.sh
migrations-dry-run: deploy/local/migrate-dry-run.sh staging
rollback-rehearsal: deploy/local/rollback-rehearsal.sh staging
monitoring-alerts: pending (Stage B) alert rules need the hosted environment
```

<!-- rf:release env=production timeout=1800 uat=not-required staging-max-age=7d watch-minutes=15 -->
```sh
build-tests: npm test
smoke: deploy/local/smoke.sh production
e2e: npm run e2e -- --base-url "$RF_BASE_URL"
review-findings: deploy/local/open-findings.sh
security-scan: npx opengrep scan --error && deploy/local/osv-offline.sh
migrations-dry-run: deploy/local/migrate-dry-run.sh production
release-notes: deploy/local/release-notes.sh
backup: deploy/local/backup-verify.sh production
watch: deploy/local/watch.sh production
monitoring-alerts: pending (Stage B) alert rules need the hosted environment
```

## Exceptions

| Check | Environment | Reason | Until | Approved by | Date |
|---|---|---|---|---|---|
| monitoring-alerts | production | Local environments only (Stage A); the post-deploy watch reads health and logs instead | Stage B | Dana Okafor | 2026-12-10 |
