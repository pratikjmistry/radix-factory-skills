## Rollback plan: [build]

**Previous build:** [artifact id], deployed [time]
**Command:** `rf-release rollback --env production`
**Rehearsed:** on staging, [time], [report path]: deploy previous, smoke, redeploy: [pass | fail]

### Triggers
- Any watch criterion breached (templates/watch-criteria.md)
- Smoke fails after deploy

### Database
- Migrations in this build: [names]. Backward compatible with the previous build: [yes | no]
- If not: restore from the pre-deploy backup [path, verified by restore at time]; data written since the deploy: [how it is kept or reconciled]

### Time to roll back
- Expected: [minutes]; measured in the rehearsal: [minutes]
