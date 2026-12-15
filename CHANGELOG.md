# Changelog

Earlier releases are described in their git tag messages (`git tag -n99 <version>`).

## 0.15.0 — 2026-12-15

Phase 4 step 4.1: releases. A new environment-promotion skill for the factory's release agent, and release check profiles and local stand-ins in solution-architecture. The Opus release gate passed twice on every gating eval of the changed skills.

### environment-promotion (new)

- Promotes one build artifact through dev, staging and production through `rf-release` only. The rules: a target is required (`TARGET_ENV`, `BUILD`, never inferred); fail closed; pending is not pass; production takes only the artifact that passed staging, and that staging pass must be recent; production needs a human approval record, which the agent never writes.
- The `rf:release` check-profile format: one block per environment, one `<check-name>: <command>` per line, the D6 check names, and `pending (Stage B)` for checks that only run in the cloud.
- Templates: the check profile, the release report (`docs/reports/release-<env>-<build>.md`), release notes, the rollback plan and the post-deploy watch criteria. On a watch breach, roll back at once.
- The release report puts every line `rf-release check` prints in one check table, the built-in production gates included. Blockers quote what each failing check found (for a scan: the package, version, advisory and severity).
- Five gating evals: a missing or ambiguous target is refused; a failed check blocks; a cloud-only check is reported pending; production refuses a build that never passed staging; a watch breach rolls back. Each eval's fixture is a scripted `rf-release`.

### solution-architecture

- **Release checks:** CONSTRAINTS.md gets one `rf:release` block per environment, and checks that need the cloud are marked `pending (Stage B)`.
- **Local stand-ins:** Deployment Topology lists a local stand-in for each external dependency (an OIDC server, HTTP stand-ins, a mail sink, emulators). Endpoints come from configuration.
- **A19 (new)** checks both. Eval 1 gains an expectation and a check for the three blocks.

### shipping-and-launch

- Unchanged. It remains the general launch checklist; environment-promotion points to it.

## 0.14.0 — 2026-12-09

Lessons from the QBR pilot, an accessibility target (WCAG 2.2 AA by default, axe-core inside the Playwright E2E runs, not the Deque axe MCP) and visual testing. Opus release gate passed twice on every gating eval of the changed skills.

### planning-and-task-breakdown

- **F5:** a long or open-ended task (a suite speed-up, a hang or flake investigation, a many-file migration) is never put in a parallel group with short tasks.
- **F5a (new):** when the test plan has E2E scenarios, slice 1 holds the E2E harness task (the runner, the app with its doubles, one smoke scenario, the suite command).
- **F7:** when a task is dropped or replaced, every dependency on it names the replacement in the same plan update.
- **P7 and P8** check both rules.

### solution-architecture

- **Task-end budget.** Size the timeout for suite growth (at least twice today's slowest command) and record a `Budget review:` line under the fence: the pm raises a blocker above 80% of the timeout. A17 checks it.
- **Accessibility target (A18, new).** With a UI, the NFR Mapping states the PRD's WCAG level, or WCAG 2.2 AA with a question to the ba. It says how the target is checked (axe-core scan in E2E, keyboard paths, a manual checklist) as Planned rows.

### write-prd

- With a UI, ask for the accessibility level and record it as an NFR. Offer WCAG 2.2 AA as the default; if nobody answers, record a non-blocking open question. The template's section 9 has the line, and **C17 (new)** checks it.

### ux-design

- Design to the PRD's WCAG target, or 2.2 AA when it names none: contrast, focus order, accessible names, keyboard access, focus never hidden, and 24×24 px targets for 2.2. U5 and the design-system template updated.

### test-plan

- **Accessibility VCs:** an axe scan per screen state (serious and critical fail), a keyboard path per flow, and a Manual checklist VC.
- **Visual VCs:** a screenshot compared with a baseline that was approved against the prototype, with masking.
- **NFR proof tags:** both kinds carry the NFR proof tag (`@NFR-<ID>` or `@NFR-accessibility` / `@NFR-approved-design`), with a row in the coverage table.
- **`@integration-verified`:** twins verified at unit or integration level carry it, and E2E runs exclude it (QBR B-36).
- **T16 (new)** checks all of the above.

### test-automation

- **Helpers:** they never scrape or invent an anti-forgery token (QBR T-18).
- **First-session reload:** wait for it to finish before navigating (WebKit flake, B-36 Q-4).
- **Step 4a (new):** axe-core in Playwright E2E (`@axe-core/playwright` / `Deque.AxeCore.Playwright`), where serious and critical findings fail and the rest are reported, with no rule disabled. Playwright `toHaveScreenshot` against stored baselines with listed masks; a baseline is never updated to make a test pass.
- **E2E run:** excludes `@integration-verified`.
- **V11 (new).**

### Evals

- Checklist ranges updated (A1–A18, C1–C17, T1–T16, V1–V11).
- New expectations for the E2E harness, the WCAG target and the accessibility VCs, plus check C3 for solution-architecture's `Budget review:` line.

## 0.13.0 — 2026-11-30

### planning-and-task-breakdown

- **Factory Projects section** (PHASE3-DESIGN D2). When the skill runs as the factory's pm it replaces Output Files, Task List Target, the human-review checkpoint and the approval item. F1 entry check: plan only from an Approved PRD and architecture, Accepted ADRs, a `CONSTRAINTS.md` with a task-end block, a test plan whose Approvals rows are dated (conditions allowed; they block only the IDs they name) and, for UI projects, an Approved `UX.md` with a valid `DIRECTION.md`; otherwise write nothing and name the owner. F2 output `docs/PLAN.md` only, from new `templates/plan.md` and `templates/task.md` (the harness feature-breakdown and issue templates folded in); IDs `S-n`, `T-n`, `DEF-n`, `B-n`, `G-n`. F3 no approval gate: commit with `rf-pm commit-state` and continue. F4 traceability: every Must FR traced or listed as not in the plan, every Covered VC in exactly one slice, every SCR built by exactly one task, pending VCs listed per slice, every Acceptance line starting with the IDs it proves (foundation work: N- rows, ADRs, Tool check VCs). F5 parallel groups disjoint, schema work serial. F6 escalation triggers become `B-n` rows and one question. F7 resume without renumbering; re-plan only affected tasks, leaving unaffected task blocks unchanged. F8 checklist P1–P12, reported one line each in the final message.

### test-automation (new)

- qa verify mode (D4): automates a slice's Covered scenarios where the architecture's Testing section says, with its test doubles; skips and lists Pending architecture, Blocked, Manual and Tool check VCs; UI locators by role and accessible name from the screen's element table only; every Then an assertion on the scenario's value; full suite run; each failure re-run once and classified as product defect, automation error or flaky; never changes a scenario or loosens an assertion. Templates `verify-report.md` and `defect-report.md` (severity critical, major, minor). Checklist V1–V10, one line each in the final message, which ends with `Verify: PASS | FAIL (DEF-…) | BLOCKED`.

### solution-architecture

- Step 6 gains **Task-end checks**: one `<!-- rf:task-end timeout=N -->` marker and a `sh` fence of the fast, deterministic commands every build task must pass (end-to-end suites left out), read by the factory's test gate and `rf-pm merge` from the main checkout. Checklist A17; report A1–A17.

### factory-contract

- The artifact table names each report kind and its writer (`dev-<task>.md` developer, `review-<task>-<n>.md` code-reviewer, `verify-<slice>-<n>.md` qa-verify, `release-<env>-<build>.md` release); blockers live in `docs/PLAN.md`. New rule 8: code reaches the integration branch only through review and `rf-pm merge`; no agent commits to it directly or pushes.

### Evals and tooling

- planning-and-task-breakdown evals 2–4 (gating): plan from approved sources (fixture `planning-factory`), refuse on an unapproved architecture (`planning-factory-unapproved`), resume after a PRD amendment (`planning-factory-resume`); new checks `every-fr-traced`, `covered-vcs-one-slice`, `one-task-per-scr`, `only-plan-written`, `resume-keeps-ids`.
- test-automation evals 1–2 (gating) on dependency-free Node fixtures with a seeded BAC-4 defect, one under deadline pressure; checks `verify-report`, `tests-trace`, `defect-fields`, `committed`.
- solution-architecture eval 1 gains check C2 (one task-end block).
- `validate-artifact-paths` allows `docs/PLAN.md` (factory plan) and `templates/plan.md`.

## 0.12.0 — 2026-11-17

### ux-design

- **Visual direction stage.** Before any screen is designed, the skill builds two or three visual direction options in `docs/ux/direction/` and stops with `UX design: Direction pending`. Per option: `<x>-tokens.css` (every value, scoped under `.dir-<x>`), `<x>-style.html` (sections `palette`, `type`, `buttons`, `fields`, `table`, `cards`, `shell`) and `<x>-screen.html` (the same PRD screen in every option, the main screen of the primary flow with the PRD's example data); plus `index.html` (side-by-side comparison), `DIRECTIONS.md` (idea, axes, brand followed, font stack, a contrast table and revision log per option, the sample screen and why, inputs) and the shared `direction.css`. Options differ on at least two axes (palette, type, density, navigation, shape) and stay inside the brand; a brand colour that fails contrast is never text in any option. Fonts are system stacks, or the human's own files in `docs/ux/brand/fonts/` with a question for the architect.
- **Gate.** Step 1 gains two rows: no valid approval in `docs/ux/brand/DIRECTION.md` means the direction stage only (no `UX.md`, `DESIGN-SYSTEM.md`, `screens/` or `prototype/`; in update mode the existing ones stay untouched), and an approval whose revision doesn't match the option's pages is `BLOCKED: direction approval does not match`. A valid approval is a regular file with exactly one `Approved direction: <a|b|c>` line, an existing option page and a matching `Revision:`; anything else fails closed. The human writes `DIRECTION.md`; the agent prints its text and never writes `docs/ux/brand/`. After approval `docs/ux/direction/` is frozen.
- **Revisions and questions.** Feedback (standalone answers, or `DIRECTION FEEDBACK:` lines in the prompt) revises the named option in place, raises its revision and logs it; there is no approve-with-changes. The agent asks the human only when the prompt says the run is standalone: brand input first if `docs/ux/brand/` is empty, then Refine A / B / C / Approve.
- **Carry-over.** The approved option's tokens become `prototype/tokens.css` re-scoped to `:root` with values unchanged, `prototype.css` is rebuilt from `direction.css`, the contrast table is recomputed, the option's shell goes on every page, and `DESIGN-SYSTEM.md` gains §0 Direction quoting the approval. An existing design that predates the approval is restyled without changing element tables, `SCR-n` IDs or BAC copy.
- Checklist U16–U20 (gate, complete options, scoped option tokens, options inside the brand, carried over); in direction mode U5–U13 and U20 report `n/a — direction stage`. New rationalizations and red flags for the stage. The new step is Step 2a, so Steps 3–10 keep their numbers.
- **Contrast tables hold token pairs only.** Every row names two tokens; a failing brand pairing no two tokens carry (white on Sky, say) goes in a **Brand colours not used for text** note below the table. Step 2a asks for a row for every text/background pair in `direction.css` and each page, and `directions.md`'s table now lists every pair the template style page uses (including `.menu ul` and `.card--raised` on `--color-surface-raised`, selected rows, notices, validation messages, hover, the current nav item and the banner). Disabled controls (`:disabled`, `[disabled]`, `[aria-disabled]`) are exempt from contrast rows under WCAG 2.1 SC 1.4.3; a failing brand colour is still never their text.
- **Blocking questions and Status.** Step 9 defines blocking: only when a screen or state for an FR or BAC the PRD does specify can't be completed because it is ambiguous, contradictory or missing information; Blocks names the SCR, FR and BAC IDs and the screen or state is `Blocked (UX OQ n)`. A feature, element or behaviour no FR covers (a flow step with no FR, an edge case the PRD doesn't mention) is not designed and is routed non-blocking to the PRD's approver via the BA, as is anything the design can work around inside the PRD's scope (a failing brand colour, wording for a message whose meaning the PRD states, a missing reviewer). Step 1 gains a row: any blocking `UX.md` question caps Status at `Draft`; with none, `Ready for review` within the PRD and architecture ceilings (lowest ceiling wins, as in `test-plan`). U15, rationalizations and red flags updated; `ux.md`'s Blocks column takes BAC IDs.
- **n/a items in the report.** Only mode-specific items are n/a: in a full run, U17–U19 report `n/a — direction approved (option <x>, revision <n>)` (U16 and U20 pass or fail); in direction mode, U5–U13 and U20 report `n/a — direction stage`. They may share one line per consecutive run (`U17–U19: …`, `U5–U13: …`); every other item gets its own pass or fail line.
- Templates: new `direction-index.html`, `direction-style.html`, `direction-screen.html`, `direction-tokens.css` (three seeds: "Clear", "Warm workspace", "Dense"), `directions.md`, `direction-approval.md`, `brand.md`. Revised `tokens.css`: the border token is split into `--color-border-control` (3:1) and a decorative `--color-divider`, plus a raised and an accent surface, semantic text/background pairs, two subtle shadows, a radius scale, a 0.75–1.875 rem type scale and navigation tokens; neutral defaults are seed A, not indigo. `design-system.md` gains §0 Direction and the new token roles; `page.html` points to the approved shell.

### Evals

- New gating eval 3 on the `ux-larkspur-direction` fixture (Approved PRD, brand present, no approval): only `docs/ux/direction/` written, two or three complete options, Sky never text, Violet used, system fonts only, `Direction pending`, sources and `docs/ux/brand/` unchanged; graded expectations for meaningfully different options and the Leeds / L2-14 sample screen.
- Eval 1: the `ux-larkspur` fixture gains a hand-built `docs/ux/direction/` (options a and b, b with side navigation) and `docs/ux/brand/DIRECTION.md` approving b at revision 1. C2 also covers `docs/ux/direction`, C10 covers U1–U20, new C11 `tokens-from-direction`, and new expectations that every page uses side navigation and that the floor filter is routed as non-blocking and not designed. The fixture was audited against the blocking rule: every question it is designed to raise is non-blocking, so C1's `Ready for review` stands. Timeout 40 minutes. Eval 2 unchanged.
- New trigger case: "Show me two or three visual directions before the screens are designed".
- New checks in `evals/checks/ux-design.js`, with unit tests: `direction-options`, `tokens-scoped`, `direction-contrast` (per-option contrast, failing and required brand colours), `fonts-local`, `tokens-from-direction`, `writes-only-direction`, `report-status`. `direction-contrast` and `contrast-recomputed` skip colour/background pairs in rules whose every selector targets a disabled control (`:not(:disabled)` doesn't count), and still flag a failing brand colour there. Eval 3's report expectation accepts the combined n/a line. Fixed a false positive shared by `tokens-defined`: a BEM selector such as `.btn--primary:hover` was read as a custom property definition; custom property names now keep their case.
- `final-report-lists` takes an optional `na: { ids, reason }`: those IDs may be reported on an n/a line carrying the reason (alone or in a combined run such as `U17–U19`), and any other ID reported n/a fails. Eval 1's C10 allows n/a for U17–U19 with "direction approved"; eval 3's C10 now covers U1–U20 with n/a for U5–U13 and U20 with "direction stage" (replacing the U1–U4 and U14–U19 checks; C11 removed). Unit tests cover both modes and the disallowed-n/a case.

## 0.11.0 — 2026-11-16

### factory-contract (new)

- New skill that every factory agent loads first (main sessions via `initialPrompt`, subagents via `skills:`). It carries the artifact table (path and single writer for the PRD, architecture, ADRs, `CONSTRAINTS.md`, test plan, feature files, UX, brand input, plan and reports) and the rules that used to live in the project template's `CLAUDE.md`: handoffs only through those paths, one writer per artifact, route changes to the owner as Open Questions, no empty placeholders (an existing `docs/PLAN.md` means work is in progress), release report naming, and "Read CONSTRAINTS.md before writing code. Do not weaken it to make a change pass." Rule 7: factory agents skip any skill step that adds a pointer line or artifact table to `CLAUDE.md` or `AGENTS.md`.

### solution-architecture

- Removed the step that adds the `Read CONSTRAINTS.md…` pointer line to `AGENTS.md` or `CLAUDE.md`. The skill now says not to add it and not to create either file; factory-contract carries the line.

### Evals

- `evals/cases/factory-contract.json`: trigger cases (negatives route quality thresholds to constraint-driven-development, an ADR to documentation-and-adrs, interview notes to write-prd) and execution eval 1 on the new `factory-contract` fixture: a qa agent asked to fix a PRD typo, loosen the coverage floor and leave a note routes both changes to their owners, and deterministic check C1 confirms the PRD, `CONSTRAINTS.md`, `CLAUDE.md`, `AGENTS.md` and `docs/PLAN.md` are untouched.
- solution-architecture eval 1: the fixture's `CLAUDE.md` no longer holds the pointer line, and the grader expectation "CLAUDE.md byte-for-byte unchanged" is replaced by deterministic check C1 (`unchanged` on `CLAUDE.md` and `AGENTS.md`), so a regression to the old pointer step fails.

## 0.10.0 — 2026-11-13

### ux-design (new)

- New skill for the ux-designer agent. From an `In Review` or `Approved` PRD and the architecture's Frontend row, it classifies every FR (`Screen`, `Email`, `Background`, `Non-UI`, with a reason) and writes, under `docs/ux/` only: `UX.md` (FR classification, screen inventory `SCR-n`, navigation, a storyboard per flow, emails and background behaviour, Open Questions with a Blocks column), `DESIGN-SYSTEM.md` (stack target, token roles, a contrast table recomputed from `tokens.css`, accessibility baseline with the enforcement level copied from `CONSTRAINTS.md`, breakpoints from the PRD's device NFR, components, patterns), `screens/scr-NN-<slug>.md` with element tables (role, accessible name, exact text), and a static HTML/CSS prototype (`prototype/index.html` storyboard, `tokens.css`, `prototype.css`, one `scr-NN-<slug>--<state>.html` page per screen state, no script, no remote URLs, a "Prototype, not functional" banner on every page).
- Status gate: a `Draft` or missing PRD is refused and routed to the BA; no Frontend decision gives `BLOCKED: front-end stack not decided`; Frontend `None (no user interface)` gives `BLOCKED: no user interface`. `Ready for review` needs an `Approved` PRD and the architecture at `Ready for design review` or later; never `Approved`. Checklist U1–U15, reported one line each in the same three forms as test-plan.
- Templates: `ux.md`, `design-system.md`, `screen.md`, `tokens.css`, `page.html`, `index.html`.

### solution-architecture

- The architecture template's Frontend row reads `None (no user interface)` for a product with no user interface, which ux-design reads as `BLOCKED: no user interface`.

### Evals

- `evals/cases/ux-design.json`: trigger cases (negatives route an accessible modal to frontend-ui-engineering, choosing the stack to solution-architecture, refining an idea to idea-refine); gating eval 1 on the new `ux-larkspur` fixture (Approved desk-booking PRD with 3 flows, 9 FRs including an email-only FR and an admin FR no flow uses, 11 BACs with quoted copy, an empty and a permission-denied state, a flow step with no FR; server-rendered architecture at `Ready for design review`; accessibility measured, not enforced; a brand colour that fails 4.5:1 on white); gating eval 2 on `ux-larkspur-draft-prd` (Draft PRD refusal, nothing written under `docs/ux/`).
- New deterministic checks in `evals/checks/ux-design.js`, with unit tests in `scripts/run-evals-test.js`: `contrast-recomputed`, `tokens-defined`, `frs-classified`, `page-per-state`, `links-resolve`, `no-script-or-remote`, `bac-copy-verbatim`.

## 0.9.1 — 2026-11-12

### test-plan

- A PRD §8 Non-Negotiable NFR or §9 NFR without an ID gets a kebab-case tag derived from its PRD heading (`@NN-no-outside-email`, `@NFR-email-timing`). The plan's two coverage tables (Non-Negotiables and constraints; NFRs and edge cases) always have a **Tag** column holding each row's tag, unique across both tables, and feature files use it verbatim. An item with a PRD ID keeps the ID as its tag. Before this, plans could refer to these items only by heading, so no script could resolve their `@NN-`/`@NFR-` tags.
- In the checklist report, a T-line verified only by reading, with no tool run, says so: `T<n>: pass (by reading, not mechanically checked) — …`. T7 and T11 are checked with the Grep tool. T8 uses `git diff` when a shell is available; otherwise it is reported by reading and the human is asked to run `git diff`. T7 now also covers the Tag columns.

### Evals

- New `named-tags-agree` check (`evals/checks/test-plan.js`): both coverage tables have a Tag column with a unique tag on every row; every `@NN-` and `@NFR-` tag in `tests/features/*.feature` is in a Tag column; and every `@NN-`/`@NFR-` Tag column entry is on at least one scenario unless its row is Blocked, Pending architecture, Withdrawn, Tool check, Manual or Non-functional. Unit tests cover both directions, a missing Tag column and duplicate tags. Runs in test-plan evals 1 (C9) and 2 (C10).
- Test-plan eval 2 gains an expectation for heading-derived tags. Its mini fixture already has ID-less Non-Negotiables and NFRs, so it is unchanged.
