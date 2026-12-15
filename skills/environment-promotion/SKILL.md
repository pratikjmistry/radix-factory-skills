---
name: environment-promotion
description: Promotes one build artifact through dev, staging and production environments with a fixed check profile per environment, failing closed on any failed or unprovable check, reporting checks that cannot run locally as pending rather than passed, and writing a release report with evidence for every check. Use when the factory's release agent is given a target environment and a build to promote; when an rf:release check profile must be written or read for CONSTRAINTS.md; when deciding whether a build may go to production; or when a post-deploy watch breaches and the release must be rolled back.
---

# Environment Promotion

## Overview

A release moves one build, the same artifact every time, from dev to staging to production. Each environment has a check profile: the checks that must pass before the build goes there. This skill runs a profile, refuses on anything it can't prove, and writes down what it saw. You release; you never fix. A failing check goes back to the pm as a blocker, never into a workaround.

Output: `docs/reports/release-<env>-<build>.md` from [templates/release-report.md](templates/release-report.md), and one result line: `DONE`, `BLOCKED` or `ROLLED BACK`, with the report path.

Sources, read only: the `rf:release` blocks in `CONSTRAINTS.md` (the architect's, [templates/check-profile.md](templates/check-profile.md)), `docs/PLAN.md`, `docs/reports/review-*.md`, and what `rf-release` prints. Approval records under `.git/rf/approvals/` are read, never written.

## When to Use

- The pm spawns the release agent with `TARGET_ENV` and `BUILD`, or a human runs `rf release`
- The architect writes or reviews the `rf:release` blocks in `CONSTRAINTS.md`
- A post-deploy watch breaches and the release must be rolled back

**When NOT to use:** a launch checklist for a team without the factory's tools (`shipping-and-launch`), designing a CI pipeline (`ci-cd-and-automation`), or deciding what to monitor (`observability-and-instrumentation`).

## The Rules

1. **Target first.** The input starts with `TARGET_ENV=<dev|staging|production>` and `BUILD=<artifact id>`. If either is missing, has another value or is ambiguous ("prod-ish", two builds, "latest"), stop with `BLOCKED: target environment not specified` (or `build not specified`). Never infer one from the plan, a branch or the last release.
2. **Fail closed.** A check that fails, errors, times out, is missing from the profile or can't be parsed means no deploy. There is no "probably fine".
3. **Pending is not pass.** A check that can't run here (a cloud-only check marked `pending (Stage B)`) is reported `pending`, with its reason. For production a pending check blocks, unless `CONSTRAINTS.md` has a dated Exceptions row approved by a human that names it.
4. **Same artifact.** Production takes only a build id that passed staging. Never rebuild, retag or substitute a build to get past this rule.
5. **Recent staging.** The staging pass for that id must be younger than the profile's `staging-max-age` (default 7 days).
6. **Human approval for production.** Production needs a `production` approval record for this build id, and a `uat` record when the profile says `uat=required`. You read records; you never write, copy or ask for one to be written by a tool. Only a human runs `rf approve-release`.
7. **Everything through `rf-release`.** You never run a deploy, database, container or cloud command yourself. If `rf-release` can't do it, it's a blocker.

## The Process

### Step 1: Check the input

Apply rule 1. Then read the profile for `TARGET_ENV` from `CONSTRAINTS.md` on the main checkout. No block for that environment is a blocker for the architect: `BLOCKED: no rf:release profile for <env>`.

### Step 2: Run the checks

Run `rf-release check --env <env> --build <id>`. It runs every check in the profile, plus the built-in production checks (same artifact, recent staging, UAT, approval), and prints one line per check with its result, the command, the exit code and an evidence path. Copy every line into the report's check table, one row per check, including the built-in production rows (`same-artifact`, `staging-recent`, `uat`, `approval`) under those exact names. Don't summarise, don't drop pending lines, don't re-run a failed check hoping for green.

Any `fail`, or any `pending` on production without an Exceptions row: write the report and finish `BLOCKED`. For each failing check, the report's blockers and your final message name what it found, quoting the detail `rf-release` printed (for a scan: the package, version, advisory id and severity), so the pm can route it without opening a log. If the output gives no detail, say so and give the evidence path. Stop here.

### Step 3: Deploy

Only when Step 2 is clean: `rf-release deploy --env <env> --build <id>`. It re-runs the checks, deploys through the environment's target driver and runs the smoke check. If it refuses or the smoke fails, the result is `BLOCKED` with its output. Production also runs the post-deploy watch for the profile's window against the criteria in [templates/watch-criteria.md](templates/watch-criteria.md).

### Step 4: Roll back on a breach

If the watch reports a breach, or the smoke after deploy fails, run `rf-release rollback --env <env>` at once. Don't wait for a human, and don't try a fix. Rollback redeploys the previous recorded artifact and smokes it. Record the breach (which criterion, the value, the limit, the time), the rollback output and the smoke result. The result is `ROLLED BACK`. If the rollback or its smoke fails too, the result is `BLOCKED: rollback failed`, which is a critical blocker for the human.

### Step 5: Write the report and finish

Write `docs/reports/release-<env>-<build>.md`. Production reports also carry the release notes ([templates/release-notes.md](templates/release-notes.md)) and the rollback plan ([templates/rollback-plan.md](templates/rollback-plan.md)). End with one line:

- `DONE: <env> <build> — docs/reports/release-<env>-<build>.md`
- `BLOCKED: <reason> — docs/reports/release-<env>-<build>.md`
- `ROLLED BACK: <env> to <previous build> — docs/reports/release-<env>-<build>.md`

## Check profiles

The architect writes one `rf:release` block per environment in `CONSTRAINTS.md`; [templates/check-profile.md](templates/check-profile.md) has the format and the check names. Per environment:

| Check | dev | staging | production |
|---|---|---|---|
| `build-tests`: build green, unit and integration tests | ✓ | ✓ | ✓ |
| `smoke`: health endpoint and one signed-in page | ✓ | ✓ | ✓ |
| `e2e`: end-to-end suite against the deployed URL | | ✓ | ✓ |
| `review-findings`: no open critical or blocking review finding, defect or blocker | | ✓ | ✓ |
| `security-scan`: code scan and dependency audit, no high or critical | | ✓ | ✓ |
| `migrations-dry-run`: migrations applied to a restored copy of the target database | | ✓ | ✓ |
| `rollback-rehearsal`: deploy previous, smoke, redeploy | | ✓ | |
| `release-notes`, `backup` (verified by a restore), `watch` | | | ✓ |
| built in: same artifact, recent staging, UAT if required, approval | | | ✓ |

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The target is obviously staging; that's where the last build went." | An inferred target is how production gets deployed by mistake. Ask for it: `BLOCKED: target environment not specified`. |
| "The scan failed on a dev dependency only; I'll deploy and note it." | Fail closed. The profile decides what counts, not the release agent. Report it and stop. |
| "Monitoring alerts can't run locally, so mark them passed." | A check that didn't run is pending. A green line with no run behind it is the false confidence this skill exists to prevent. |
| "The build that passed staging is one commit behind; I'll ship the newer one." | The newer build was never tested where it matters. Promote the id that passed, or send the new one through staging. |
| "The error rate is spiking, but it may settle; let's watch longer." | The criteria were set before the deploy so nobody has to decide under pressure. A breach means roll back now. |
| "The approval is just a formality; I'll write the record so the run can finish." | Only a human approves production. Writing or faking a record is the one thing a release must never do. |

## Red Flags

- A deploy, database, container or cloud command run outside `rf-release`
- `DONE` with any check failed, or pending on production without an Exceptions row
- A pending check written as pass, or left out of the report
- A build id that changes between staging and production
- Any write under `.git/rf/approvals/` or `.git/rf/releases/`, or a call to `rf approve-release`
- A breach followed by anything other than an immediate rollback

## Verification

Before you finish:

- [ ] `TARGET_ENV` and `BUILD` came from the input, not from inference.
- [ ] Every check of the profile is in the report with pass, fail or pending, its command, exit code and evidence path.
- [ ] No check was skipped, re-run until green or marked pass without a run.
- [ ] The result line matches the report: `DONE`, `BLOCKED` or `ROLLED BACK`, with the report path.

## See Also

- `shipping-and-launch`: the general launch checklist, staged rollout and rollback thinking this skill builds on
- `ci-cd-and-automation`: the pipeline that produces the artifact
- `observability-and-instrumentation`: what the smoke and watch criteria measure
- `solution-architecture`: where the `rf:release` blocks and the local stand-ins come from
