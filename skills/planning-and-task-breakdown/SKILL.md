---
name: planning-and-task-breakdown
description: Breaks work into ordered tasks. Use when you have a spec or clear requirements and need to break work into implementable tasks. Use when a task feels too large to start, when you need to estimate scope, or when parallel work is possible. In a factory project, the pm uses it to write the build plan, docs/PLAN.md.
---

# Planning and Task Breakdown

## Overview

Decompose work into small, verifiable tasks with explicit acceptance criteria. Good task breakdown is the difference between an agent that completes work reliably and one that produces a tangled mess. Every task should be small enough to implement, test, and verify in a single focused session.

## When to Use

- You have a spec and need to break it into implementable units
- A task feels too large or vague to start
- Work needs to be parallelized across multiple agents or sessions
- You need to communicate scope to a human
- The implementation order isn't obvious

**When NOT to use:** Single-file changes with obvious scope, or when the spec already contains well-defined tasks.

## Factory Projects

When you work as the factory's pm (the `factory-contract` skill is loaded, or you are told you are the factory pm), this section **replaces** Output Files, Task List Target, the "Review with human" checkpoint and the last Verification item below. Everything else (vertical slices, sizing, dependency order) still applies.

### F1. Entry check: plan only from approved sources

Read the status of every source first. Write nothing when a check fails: name the missing approval and its owner, and stop.

| Source | Needs |
|---|---|
| `docs/PRD.md` | Status `Approved` |
| `docs/ARCHITECTURE.md` | Status `Approved`; every ADR a task will trace is `Accepted` |
| `CONSTRAINTS.md` | Present, with a `## Task-end checks` block (a `<!-- rf:task-end timeout=N -->` marker and a `sh` fence) |
| `docs/TEST-PLAN.md` | Every Approvals row dated by its named approver, optionally "with condition: <IDs>". Status may stay `Draft` only for those conditions |
| `docs/ux/UX.md` (when the architecture names a UI stack) | Status `Approved`, and `docs/ux/brand/DIRECTION.md` holds a valid approval |

A recorded condition blocks only the IDs it names: the tasks and VCs it reaches are `blocked (condition)`, nothing else is. Write the result in the plan header (`Entry check:`).

### F2. Output: `docs/PLAN.md` only

Use `templates/plan.md` for the file and `templates/task.md` for each task. No `tasks/` folder, no `tasks/todo.md`, no external tracker, no other file. IDs: `S-n` slices, `T-n` tasks, `DEF-n` defects, `B-n` blockers, `G-n` parallel groups. Record each source's status and commit SHA in the header.

### F3. No approval gate

The plan gate is notify-only. Commit the plan (`rf-pm commit-state "plan: <summary>"`), show the human a summary, and continue with the first ready tasks. Don't wait for an approval and don't ask "shall I proceed?".

### F4. Traceability

- Every Must FR maps to at least one task, or to a row in "Not in this plan" with a reason.
- Every VC whose method is a scenario and whose status is Covered is verified by exactly one slice.
- Every UI task names exactly one SCR, and every SCR is named by exactly one task: that task builds the screen. When a screen needs more work than one M task, the other tasks are non-UI (data, rules, jobs): they don't name the SCR, and the screen's task depends on them.
- VCs that are Pending architecture, Blocked, Manual or Tool check are listed per slice with what they wait for, never silently dropped.
- Every task traces the FR, BAC, VC, SCR, ADR and N- rows it serves; its acceptance quotes them by ID. A behaviour task quotes the BACs and VCs it proves; a foundation task with no BAC quotes the N- rows, ADRs or Tool check VCs it wires up. Start every Acceptance line with those IDs: a BAC, VC, N- row or ADR, never an FR (FRs belong in Traces). Enabling work for a behaviour quotes that behaviour's BAC or VC ("BAC-4: …"), or the ADR or N- row it implements. A task with none of these to quote is a sign it belongs inside another task.

### F5. Parallel groups

Tasks in one group touch disjoint "Files likely touched", share no contract that isn't built yet, and none changes the schema or migrations. Schema and migration tasks are always serial. Never put more tasks in a group than the header's maximum parallel developers.

A long or open-ended task (speeding up a suite, chasing a hang or a flaky test, a migration across many files, anything without a clear end) is in no parallel group with short tasks: give it its own group or none. A group is reviewed and merged together, so one open-ended task holds every short task beside it.

### F5a. E2E harness in slice 1

When the test plan has end-to-end scenarios (VCs whose method is a scenario run against the running app), slice 1 holds a task that sets up the end-to-end harness: the runner from the architecture, the app started with its test doubles, one smoke scenario that passes, and the suite's command. Every later slice's verification runs on it. Without it, the first slice's verification builds the harness under time pressure and every slice after waits for it.

### F6. Escalate, don't decide

Each of these stops the affected tasks and becomes a `B-n` row plus one question to the human (AskUserQuestion, with the options):

- a new dependency not in the approved architecture
- a schema or data-model change not in the design
- work outside the approved PRD or architecture
- requirement ambiguity (owner: the ba)
- any change that would lower a bar in `CONSTRAINTS.md`
- a loop limit exceeded (review: 2 fix rounds; qa: 3 fix rounds per slice)

Record the answer verbatim with who gave it and the date. Independent tasks keep going. A requirement or design change goes to its owner (ba, architect); you never edit their files.

### F7. Resume and re-plan

An existing `docs/PLAN.md` is resumed, never replaced. On resume, compare the recorded source SHAs with the current ones. When a source changed, re-plan only the affected tasks: keep every ID, append new tasks with new IDs, and mark superseded ones `dropped` with a reason. Leave every unaffected task block exactly as it is: its fields, dependencies, status and loop counts. Never renumber, never delete a row. When a task is dropped or replaced, every task that depends on it names the replacement in "Depends on" (or drops the dependency, with the reason in the Log) in the same plan update. No task may depend on a dropped task.

### F8. Checklist P1–P12

In your final message, report each item by ID, pass or fail, one line each (no ranges such as "P1–P5: pass"):

- **P1** Every source's status and SHA read and recorded in the header.
- **P2** Entry check passed (or passed with conditions, each listed with the IDs it blocks).
- **P3** Every Must FR traced to a task or listed in "Not in this plan" with a reason.
- **P4** Every Covered scenario VC verified by exactly one slice.
- **P5** One UI task per SCR, and every UI task names its SCR.
- **P6** Every task is XS, S or M; every Acceptance line starts with a BAC, VC, N- row or ADR (never an FR); every task has a definition of done.
- **P7** Dependencies form no cycle; every dependency exists and none is a dropped task (a dependency on a dropped or replaced task names its replacement).
- **P8** Parallel groups have disjoint files, are no larger than the maximum, and put no long or open-ended task beside short ones; when the test plan has end-to-end scenarios, slice 1 has the E2E harness task.
- **P9** Schema and migration tasks are serial.
- **P10** Pending, Blocked, Manual and Tool check VCs listed per slice with what they wait for.
- **P11** Every escalation trigger found is a `B-n` row with a question.
- **P12** Only `docs/PLAN.md` written, committed with `rf-pm commit-state`, no approval waited for.

## The Planning Process

### Step 1: Enter Plan Mode

Before writing any code, operate in read-only mode:

- Read the spec and relevant codebase sections
- Identify existing patterns and conventions
- Map dependencies between components
- Note risks and unknowns

**Do NOT write code during planning.** The output is a plan document saved to `tasks/plan.md` and a task list recorded in the task list target (see Output Files; default `tasks/todo.md`), not implementation.

### Step 2: Identify the Dependency Graph

Map what depends on what:

```
Database schema
    │
    ├── API models/types
    │       │
    │       ├── API endpoints
    │       │       │
    │       │       └── Frontend API client
    │       │               │
    │       │               └── UI components
    │       │
    │       └── Validation logic
    │
    └── Seed data / migrations
```

Implementation order follows the dependency graph bottom-up: build foundations first.

### Step 3: Slice Vertically

Instead of building all the database, then all the API, then all the UI — build one complete feature path at a time:

**Bad (horizontal slicing):**
```
Task 1: Build entire database schema
Task 2: Build all API endpoints
Task 3: Build all UI components
Task 4: Connect everything
```

**Good (vertical slicing):**
```
Task 1: User can create an account (schema + API + UI for registration)
Task 2: User can log in (auth schema + API + UI for login)
Task 3: User can create a task (task schema + API + UI for creation)
Task 4: User can view task list (query + API + UI for list view)
```

Each vertical slice delivers working, testable functionality.

### Step 4: Write Tasks

Each task follows this structure, whether it lands in the markdown task list or as an item in an external tracker (see Output Files):

```markdown
## Task [N]: [Short descriptive title]

**Description:** One paragraph explaining what this task accomplishes.

**Acceptance criteria:**
- [ ] [Specific, testable condition]
- [ ] [Specific, testable condition]

**Verification:**
- [ ] Tests pass: [the repository's focused-test command]
- [ ] Build succeeds: [the repository's build command]
- [ ] Manual check: [description of what to verify]

**Dependencies:** [Task numbers this depends on, or "None"]

**Files likely touched:**
- `src/path/to/file.ts`
- `tests/path/to/test.ts`

**Estimated scope:** [Small: 1-2 files | Medium: 3-5 files | Large: 5+ files]
```

### Step 5: Order and Checkpoint

Arrange tasks so that:

1. Dependencies are satisfied (build foundation first)
2. Each task leaves the system in a working state
3. Verification checkpoints occur after every 2-3 tasks
4. High-risk tasks are early (fail fast)

Add explicit checkpoints to the task list target:

```markdown
## Checkpoint: After Tasks 1-3
- [ ] All tests pass
- [ ] Application builds without errors
- [ ] Core user flow works end-to-end
- [ ] Review with human before proceeding
```

## Task Sizing Guidelines

| Size | Files | Scope | Example |
|------|-------|-------|---------|
| **XS** | 1 | Single function or config change | Add a validation rule |
| **S** | 1-2 | One component or endpoint | Add a new API endpoint |
| **M** | 3-5 | One feature slice | User registration flow |
| **L** | 5-8 | Multi-component feature | Search with filtering and pagination |
| **XL** | 8+ | **Too large — break it down further** | — |

If a task is L or larger, it should be broken into smaller tasks. An agent performs best on S and M tasks.

**When to break a task down further:**
- It would take more than one focused session (roughly 2+ hours of agent work)
- You cannot describe the acceptance criteria in 3 or fewer bullet points
- It touches two or more independent subsystems (e.g., auth and billing)
- You find yourself writing "and" in the task title (a sign it is two tasks)

## Output Files

- **Plan document:** Save the implementation plan to `tasks/plan.md`. This is always a markdown file — design decisions, risks, and open questions don't map cleanly onto individual tracker issues.
- **Task list:** Record each task in the **task list target** (defined below).

Create the `tasks/` directory if it does not exist.

**Never overwrite an incomplete plan.** Before writing `tasks/plan.md` or `tasks/todo.md`, check whether they already exist and still contain unchecked tasks:

- Same work being replanned (the user asked to revise or extend this plan) → update the existing files in place.
- Different work → **stop and ask.** The unchecked tasks may be mid-build in another session. Do not delete, overwrite, or rename the existing files on your own; present the conflict and let the user decide (finish the old plan first, explicitly discard it, or tell you where the new plan should go).

The same rule applies to an external task list target: never bulk-close or delete another plan's open tracker items to make room for new ones.

### Task List Target

The task list target is where tasks and checkpoints are recorded. It is defined once, here; every other reference in this skill defers to it.

- **Default: a checklist-style markdown file at `tasks/todo.md`.** This is the convention the `/build` command and other downstream tooling expect. Use it unless the project says otherwise.
- **External tracker:** if the project's agent rules (`CLAUDE.md`, `AGENTS.md`, etc.) or the user designate an issue tracker (e.g. GitHub Issues, Jira, Linear, `bd`/beads), create one tracker item per task instead of writing `tasks/todo.md`. Map the Step 4 structure onto the tracker's fields: acceptance criteria and verification steps in the item body, dependencies via the tracker's linking mechanism (`bd dep add`, "blocked by", etc.). Record Step 5 checkpoints as tracker items too, or as a checklist in the plan document if the tracker has no natural equivalent.

When using an external tracker, note it in `tasks/plan.md` (e.g. "Tasks tracked in Linear project FOO") so downstream steps and future sessions know where to look, and keep the plan document's Task List section as an ordered index of tracker item IDs or links rather than a duplicate checklist.

## Plan Document Template

```markdown
# Implementation Plan: [Feature/Project Name]

## Overview
[One paragraph summary of what we're building]

## Architecture Decisions
- [Key decision 1 and rationale]
- [Key decision 2 and rationale]

## Task List

### Phase 1: Foundation
- [ ] Task 1: ...
- [ ] Task 2: ...

### Checkpoint: Foundation
- [ ] Tests pass, builds clean

### Phase 2: Core Features
- [ ] Task 3: ...
- [ ] Task 4: ...

### Checkpoint: Core Features
- [ ] End-to-end flow works

### Phase 3: Polish
- [ ] Task 5: ...
- [ ] Task 6: ...

### Checkpoint: Complete
- [ ] All acceptance criteria met
- [ ] Ready for review

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| [Risk] | [High/Med/Low] | [Strategy] |

## Open Questions
- [Question needing human input]
```

When tasks live in an external tracker, keep the Task List section above as an ordered index of tracker item IDs or links instead of a duplicate checklist.

## Parallelization Opportunities

When multiple agents or sessions are available:

- **Safe to parallelize:** Independent feature slices, tests for already-implemented features, documentation
- **Must be sequential:** Database migrations, shared state changes, dependency chains
- **Needs coordination:** Features that share an API contract (define the contract first, then parallelize)

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll figure it out as I go" | That's how you end up with a tangled mess and rework. 10 minutes of planning saves hours. |
| "The tasks are obvious" | Write them down anyway. Explicit tasks surface hidden dependencies and forgotten edge cases. |
| "Planning is overhead" | Planning is the task. Implementation without a plan is just typing. |
| "I can hold it all in my head" | Context windows are finite. Written plans survive session boundaries and compaction. |
| "The old `tasks/plan.md` is stale, I'll just replace it" | Unchecked tasks may be mid-build in another session. Overwriting them destroys work state that exists nowhere else. Stop and ask. |

## Red Flags

- Starting implementation without a written task list
- Overwriting a `tasks/plan.md` or `tasks/todo.md` that still has unchecked tasks for different work, without asking
- Writing `tasks/todo.md` when the project has designated an external tracker (or scattering tasks across both)
- Tasks that say "implement the feature" without acceptance criteria
- No verification steps in the plan
- All tasks are XL-sized
- No checkpoints between tasks
- Dependency order isn't considered

## Verification

Before starting implementation, confirm:

- [ ] Every task has acceptance criteria
- [ ] Every task has a verification step
- [ ] Task dependencies are identified and ordered correctly
- [ ] Tasks are recorded in the task list target (default `tasks/todo.md`)
- [ ] No pre-existing incomplete plan was overwritten without explicit user confirmation
- [ ] No task touches more than ~5 files
- [ ] Checkpoints exist between major phases
- [ ] The human has reviewed and approved the plan

## See Also

Acceptance criteria are per-task and answer "did we build the right thing?". They sit on top of the project-wide Definition of Done, the standing bar every task clears before it counts as done. See `../../references/definition-of-done.md`.
