### T-[n] [Short title: what the user or system can do when it's done]

- Slice: S-[n] · Kind: [code | test-automation | fix (DEF-n)] · Size: [XS | S | M]
- Traces: [FR-n]; [BAC-n]; [VC-n]; [SCR-n]; [ADR-nnnn]; [N-n]
- Description: [What this task builds and why, in one paragraph]
- Acceptance: [starts with BAC-n / VC-n (enabling work: the BAC or VC it enables, or N-n, ADR-nnnn, VC-n Tool check); never an FR; then what each means for this task]
- Definition of done: task-end checks pass; review approved for the head commit; merged by rf-pm
- Depends on: [T-n, or none] · Parallel group: [G-n, or none]
- Files likely touched: [paths]
- Status: [todo | in progress | in review | changes requested | merged | verified | blocked (B-n) | dropped]
- Loops: review [0]/2 · qa (slice S-[n]) [0]/3
- Branch: [name @ sha, once spawned] · Reports: [docs/reports/dev-T-n.md, review-T-n-k.md]

<!-- Folds the harness issue template (Description, Business Acceptance Criterion, Verification Criterion, Dependencies, Definition of Done) into one block; the feature-breakdown template becomes the Slices table. -->
