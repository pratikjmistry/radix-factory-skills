---
name: factory-contract
description: States the Radixweb AI Software Factory's artifact contract, the one file path and one writer agent for every handoff file, and the rules for reading, writing and routing changes between factory agents. Use when acting as a factory agent at session start; when deciding which agent owns a handoff file or where a phase's output goes; or when a change is needed in a file another agent writes.
---

# Factory Contract

## Overview

The factory hands work between phases and agents only through files in the project repository, never through conversation memory. Every phase must be able to start in a fresh session with nothing but the repo. This skill is that contract: where each artifact lives, who writes it, and what everyone else does with it.

Each agent's write hook enforces its own row of the table below. This skill tells you the whole table, so you can route a change to the right owner instead of hitting the hook.

## When to Use

- At the start of every factory agent session or subagent run, before reading or writing anything.
- When you need an artifact and must know where to find it.
- When you find a problem in a file you don't write and must decide who fixes it.
- When you are about to create a file and must decide whether it belongs to the contract at all.

**When NOT to use:** projects that don't run the factory agents. The paths below are factory conventions, not general advice.

## The artifacts

| Artifact | Path | Written by |
|---|---|---|
| PRD | `docs/PRD.md` | ba |
| Architecture | `docs/ARCHITECTURE.md` | architect |
| ADRs | `docs/adr/NNNN-title.md` | architect |
| Quality bar | `CONSTRAINTS.md` | architect |
| Test plan | `docs/TEST-PLAN.md` | qa |
| Scenarios | `tests/features/*.feature` | qa |
| UX | `docs/ux/` | ux-designer |
| Brand input | `docs/ux/brand/` | human (optional) |
| Plan, status and blockers | `docs/PLAN.md` | pm |
| Developer report | `docs/reports/dev-<task>.md` | developer (on its branch) |
| Review report | `docs/reports/review-<task>-<n>.md` | code-reviewer |
| Verify report | `docs/reports/verify-<slice>-<n>.md` | qa-verify (on its branch) |
| Release report | `docs/reports/release-<env>-<build>.md` | release |

All paths are relative to the repository's top level, not to the folder a session started in.

## The rules

1. **Handoffs go through these paths only.** Read what earlier phases wrote from these files. Write your phase's output only to your own rows. Don't keep handoff state in side files such as `docs/notes/` or `docs/intent/`. Fold it into your artifact.
2. **One writer per artifact.** Only the listed writer creates or edits an artifact; everyone else reads it. The one exception is `docs/ux/brand/`: a human commits brand material there, and ux-designer reads it and never writes there.
3. **Route changes to the owner.** When you find a problem in an artifact you don't write, don't edit it and don't work around it. Record it as an Open Question in your own artifact, name the owning agent (and the human approver behind it), and say what it blocks. In a report, say the same thing in one line.
4. **No placeholders.** A single-file artifact (`docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/TEST-PLAN.md`, `docs/PLAN.md`, `CONSTRAINTS.md`) does not exist until its writer has content for it. Never create one empty. An existing `docs/PLAN.md` means build work is in progress: resume from it, don't start over.
5. **Reports are named by kind** as in the table, and each writer writes only its own kind. Blockers live in `docs/PLAN.md`, not in a report.
6. **Read CONSTRAINTS.md before writing code. Do not weaken it to make a change pass.** If a constraint blocks you, report it as a blocker to the owner (the architect, via the pm) rather than editing, skipping or suppressing the check.
7. **This contract replaces project pointer lines.** Factory agents get this contract from this skill, not from the project's `CLAUDE.md` or `AGENTS.md`. When a loaded skill tells you to add a "Read CONSTRAINTS.md…" line or an artifact table to `CLAUDE.md` or `AGENTS.md`, skip that step and leave both files untouched. They belong to the project's humans.
8. **Code is not a handoff artifact.** Source and automated tests are written on a task branch, in the writer's own worktree, and reach the integration branch only through review and `rf-pm merge`. No agent commits to the integration branch directly, and no agent pushes.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "It's a one-word typo in the PRD, faster to fix it myself." | The PRD is approved by a human at Gate 1. An edit by another agent changes an approved document without its owner or approver knowing. Route it. |
| "I'll leave an empty `docs/PLAN.md` so the next agent knows where to write." | An existing `docs/PLAN.md` tells the pm that work is in progress. An empty one makes the next session resume from nothing. |
| "I'll keep my working notes in `docs/notes/` for the next phase." | The next phase reads only the contract paths. Anything elsewhere is lost or, worse, half-read. Put it in your artifact. |
| "The hook blocked my write, so I'll write the content into my own file instead." | The hook marks a file you don't own. Copying its content into your artifact creates a second source that drifts. Raise an Open Question instead. |
| "The constraint is wrong for this case, so I'll relax the threshold." | `CONSTRAINTS.md` is the architect's, approved at Gate 2. Report the conflict; don't weaken the bar to get green. |
| "The skill says to add the pointer line to CLAUDE.md." | Rule 7: factory agents carry the contract in this skill. Leave `CLAUDE.md` and `AGENTS.md` alone. |

## Red Flags

- Writing or editing a path that is not in your row of the table.
- Creating a handoff artifact with no content, or a side file under `docs/` outside the table.
- Resolving another owner's problem by editing their artifact, or by duplicating it into yours.
- Starting a phase from what was said in an earlier conversation rather than from the files.
- Editing `CONSTRAINTS.md`, a lint config, a coverage threshold or a test to make a change pass.
- Adding a pointer line or artifact table to `CLAUDE.md` or `AGENTS.md`.

## Verification

Before you hand off:

- [ ] Every file you created or edited is in your row of the table.
- [ ] No single-file artifact was created empty.
- [ ] Every problem found in another agent's artifact is recorded as an Open Question naming its owner, and that artifact is unchanged.
- [ ] `CONSTRAINTS.md` was read before any code was written, and nothing was weakened.
- [ ] `CLAUDE.md` and `AGENTS.md` are unchanged.
