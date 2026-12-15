## Post-deploy watch: [env] [build]

Set before the deploy, never during it. A breach of any line means roll back at once.

**Window:** [watch-minutes from the profile] minutes after the smoke passes.

| Criterion | Source | Limit | Breach when |
|---|---|---|---|
| Health endpoint | `[url]/healthz` polled every 30 s | 200 | 2 failures in a row |
| Server errors | app logs, 5xx share of requests | [baseline + margin, e.g. 1%] | over the limit for 2 consecutive minutes |
| Unhandled exceptions | app logs | [0 new kinds] | any new exception type |
| Scheduled jobs | job run records | [each due job succeeds] | a due job fails |
| [project criterion] | [source] | [limit] | [condition] |

Cloud alerts and dashboards are pending (Stage B) on the local environments; the watch reads health and logs through the target driver.
