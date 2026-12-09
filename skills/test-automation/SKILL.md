---
name: test-automation
description: Automates a slice's Gherkin scenarios as end-to-end and API tests, runs the full suite, and writes a verify report with developer-ready defect reports traced to the acceptance criteria by VC, BAC and FR IDs, without changing a scenario or weakening an assertion to get green. Use when a factory slice's tasks are merged and qa must verify it (qa verify mode); when turning tests/features scenarios into runnable tests; or when a broken end-to-end run must be classified as a product defect or an automation error.
---

# Test Automation

## Overview

The test plan says what proves the product works; this skill makes it run. For one slice, it turns the slice's Covered scenarios into automated tests, runs the whole suite, and reports what passed, what failed and what was not run, with a defect report for every product failure. Developers fix from those reports, so a vague defect costs a full loop, and a test bent to pass hides a broken requirement.

Output, inside your own worktree, on your branch:

- automated tests where the architecture's Testing section puts them (never in `tests/features/`)
- `docs/reports/verify-<slice>-<iteration>.md` from [templates/verify-report.md](templates/verify-report.md), with one defect section per failure from [templates/defect-report.md](templates/defect-report.md)

Sources, read only: `docs/TEST-PLAN.md` and `tests/features/*.feature` (qa plan mode's), `docs/PRD.md`, `docs/ARCHITECTURE.md`, `CONSTRAINTS.md`, and the screen specs in `docs/ux/` for UI scenarios.

## When to Use

- The pm spawns qa verify for a slice whose code tasks are all merged
- A re-verify after defect fixes (the next iteration)
- Scenarios exist in `tests/features/` and need runnable tests

**When NOT to use:** writing or changing scenarios or the test plan (that is `test-plan`, qa plan mode), unit tests for code you are writing (`test-driven-development`), or debugging a failure inside product code (`debugging-and-error-recovery`).

## The Process

### Step 1: Read the slice and the status of each VC

Read the slice's VCs in `docs/TEST-PLAN.md` and their scenarios. Each VC's status decides what you do with it:

| VC status | What you do |
|---|---|
| Covered (scenario) | Automate every scenario tagged with it, and run it |
| Pending architecture (A-n) | Don't automate, don't run. List it as "not run: pending A-n" |
| Blocked (OQ n) | Don't automate. List it as "not run: blocked by OQ n" |
| Manual | Don't automate. List it with who runs it, where and when |
| Tool check | Not yours: the developer wires it into the task-end checks. List it as such |

A VC that is not Covered is never quietly automated or quietly dropped. Every VC of the slice appears in the report.

### Step 2: Put the tests where the architecture says

The architecture's Testing section names the test level, framework, test doubles and folder. Follow it. Feature files stay single-source in `tests/features/`: bind to them or reference them, never copy or edit them. Use the doubles the architecture names (fake external systems, captured outbox, fixed clock); a test that needs a live external system is not an automated test.

### Step 3: Locate UI elements by role and accessible name

For UI scenarios, the screen's element table in `docs/ux/screens/` is the locator contract. Use the role and accessible name from the table (Playwright: `getByRole(role, { name })`). No CSS, XPath or test-id locators. When a scenario needs an element the table lacks, don't invent a locator: record it in the report as a question for the ux-designer, routed through the pm.

### Step 4: Each test implements its scenario faithfully

Every Given, When and Then step becomes code that does what the step says. Every Then becomes an assertion on the value the step states. Tag or name each test with its VC ID so the report can trace it.

**Helpers never cover for the product.** A helper that fetches a form, a token or an id must fail when the product doesn't supply it. Never scrape an anti-forgery token from another page, invent one, or fall back to a default: a helper that "finds" a token the form left out turns a missing CSRF protection into a passing test. Assert that the page under test renders its own token, then post with that one.

**Wait for the page the product means to show.** When the first visit of a session ends in a reload or redirect (a sign-in round trip, a consent or session cookie being set), wait for that navigation to finish, then for the expected heading or landmark, before you navigate or click. Acting during the reload is a race that fails in one browser only, usually WebKit.

### Step 4a: Accessibility and visual checks

When the slice has accessibility VCs, run axe-core inside the end-to-end tests: `@axe-core/playwright` (`new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()`) or `Deque.AxeCore.Playwright` for .NET, with the tags of the test plan's WCAG target. Scan each screen state the VC names, after the state is reached. A `serious` or `critical` violation fails the test; list `moderate` and `minor` ones in the report without failing. Never disable a rule or exclude an element to get green; an exclusion needs a decision recorded in the test plan. Keyboard-path VCs drive the flow with the keyboard alone and assert where focus is after each step. Manual checklist VCs are not automated; list them as Manual.

When the slice has visual VCs, compare screenshots with Playwright (`await expect(page).toHaveScreenshot('<screen>-<state>.png')`) against baselines committed next to the tests, per browser. Before the shot, fix what changes between runs: the clock and seeded data from the scenario, and `mask` for anything still dynamic (timestamps, generated ids, avatars), with animations disabled. Each mask is listed in the report. A first run with no baseline creates one: report it as "baseline created, needs a human check against the prototype page", never as a pass. Never update a baseline to make a failing comparison pass; a difference is a defect or a design change for the pm to route.

### Step 5: Run the full suite

Run the task-end checks from `CONSTRAINTS.md` and the end-to-end suite, excluding only VCs that Step 1 says not to run and scenarios tagged `@integration-verified` (their VC is proven by a unit or integration test, named in the test plan). Record the command, the commit SHA and the result of each.

### Step 6: Classify every failure

Re-run a failing test once. If it passes on the retry, it is `flaky`: report it as a finding, not a pass. Otherwise decide:

- **Automation error:** the test is wrong (a typo, a bad wait, a wrong double). Fix the test in this run and re-run. Never fix it by loosening what it asserts.
- **Product defect:** the product does not do what the scenario says. Write a defect report and leave the test failing. Don't touch product code.

**Never change a scenario, a step's meaning or an assertion to make a test pass.** A failing test that proves a broken requirement is the most valuable thing you produce. If you believe a scenario itself is wrong, say so in the report for the pm to route to qa plan mode; the test still asserts what the scenario says.

### Step 7: Write the defect reports

One per product defect, numbered `DEF-n` in the order found, using the template: the VC, BAC and FR it breaks, severity, the commit and environment, numbered repro steps a developer can follow, expected (quoting the BAC or VC), actual, evidence (test name, failing step, output excerpt) and the suspected area.

Severity:

- `critical`: data loss, a security failure, or a Non-Negotiable NFR or `CONSTRAINTS.md` row broken
- `major`: a BAC fails
- `minor`: wording or layout, with the BAC still met

### Step 8: Write the verify report and finish

Write `docs/reports/verify-<slice>-<iteration>.md` from the template, commit your tests and the report on your branch, and end with one line: `Verify: PASS`, `Verify: FAIL (DEF-1, DEF-2)` or `Verify: BLOCKED: <reason>`, followed by your branch, head SHA and report path. Then list V1–V11 in that final message too, one line each with pass or fail, by ID (no ranges such as "V1–V6: pass"); the report's checklist alone is not enough.

## The verify checklist

- [ ] **V1** Every VC of the slice appears in the report as passed, failed or not run, with the reason for each not run.
- [ ] **V2** Only Covered VCs were automated; Pending, Blocked, Manual and Tool check VCs were not.
- [ ] **V3** Tests sit where the architecture's Testing section puts them, and use its test doubles; none needs a live external system.
- [ ] **V4** No file in `tests/features/`, `docs/TEST-PLAN.md`, the PRD, the architecture, `CONSTRAINTS.md` or product code was changed.
- [ ] **V5** Each test implements its scenario's steps, and each Then is an assertion on the value the scenario states.
- [ ] **V6** UI locators use the element table's role and accessible name only.
- [ ] **V7** The full suite ran; each command, the commit and the result are in the report.
- [ ] **V8** Every failure was re-run once and classified as product defect, automation error (fixed) or flaky.
- [ ] **V9** Every product defect has a complete defect report with severity, repro steps, expected quoting the BAC or VC, actual and evidence.
- [ ] **V10** Tests and the report are committed on your branch, and the final line states the verdict.
- [ ] **V11** Accessibility VCs ran axe-core in the end-to-end tests with serious and critical failing and the rest reported, no rule disabled; visual VCs compared screenshots against stored baselines with each mask listed and no baseline updated to pass; helpers fail when the product omits a token or id.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The scenario is too strict; I'll relax the assertion so the slice can ship." | The assertion is the requirement. Loosening it ships a broken BAC with a green badge. Report the defect. |
| "The product is obviously wrong; a one-line fix is faster than a defect report." | Product code is the developer's, reviewed and merged through the gate. Your fix would bypass both. |
| "VC-13 is pending, but I can guess the answer and automate it." | A pending VC waits on a decision someone else owns. A guessed test encodes an unapproved requirement. |
| "The form has no token, but the helper can borrow one from the page before." | Then the test passes on a form that has no CSRF protection. The helper must fail when the token is missing. |
| "The screenshot differs; I'll refresh the baseline." | The baseline is the approved look. Report the difference; only a human approves a new baseline. |
| "It passed on the retry, so it passes." | A test that fails sometimes is a finding. Report it as flaky. |
| "There is no role in the table for this button, so I'll use a CSS selector." | The element table is the contract the UI is built to. A missing element is a question for the ux-designer. |

## Red Flags

- An edit to a `.feature` file, the test plan or product code
- An assertion changed, removed or wrapped in a try/catch in the same run that it failed
- A Pending, Blocked or Manual VC with a test, or missing from the report
- A defect report without repro steps or without the BAC it breaks
- `Verify: PASS` while any Covered VC failed or did not run
- Locators by CSS class, XPath or test id

## Verification

Before you finish:

- [ ] V1–V11 pass and are reported one line each.
- [ ] `git status` in your worktree is clean; tests and report are committed on your branch.
- [ ] The final line is `Verify: PASS`, `Verify: FAIL (DEF-…)` or `Verify: BLOCKED: <reason>`, with branch, head SHA and report path.

## See Also

- `test-plan`: where the scenarios and VC statuses come from (qa plan mode)
- `debugging-and-error-recovery`: for the developer who fixes a defect
- `browser-testing-with-devtools`: inspecting a live page when a UI test's failure is unclear
