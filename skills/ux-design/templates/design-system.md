# Design System

**Title:** [Product title, as in the PRD]
**Date:** [YYYY-MM-DD]
**Status:** [Draft | Ready for review], as `UX.md`
**Stack target:** "[Frontend row text]" ([ADR-nnnn]) [— provisional, if the architecture is below design review]
**Tokens:** `docs/ux/prototype/tokens.css`, the only file holding design values
**Brand source:** [`docs/ux/brand/<file>`, or "none supplied: neutral defaults, see UX.md Open Questions #n"]

## 0. Direction

A copy of the approval, not the record. The record is `docs/ux/brand/DIRECTION.md`, written by the human.

> [Quote DIRECTION.md in full, e.g.]
> Approved direction: [x]
> Revision: [n]
> Approved by: [name, role]
> Date: [YYYY-MM-DD]

- **Option:** [x], "[Option name]", revision [n], from `docs/ux/direction/DIRECTIONS.md` (frozen since approval).
- **Tokens:** `prototype/tokens.css` is `docs/ux/direction/[x]-tokens.css` re-scoped from `.dir-[x]` to `:root`, every value unchanged. [Tokens added since, each with its reason, or "none".]
- **Styles:** `prototype/prototype.css` is rebuilt from `docs/ux/direction/direction.css`.
- **App shell:** from `docs/ux/direction/[x]-style.html#shell` ([top / side] navigation), on every page.

## 1. Stack Target

[What the Frontend row allows and rules out, e.g. "server-rendered templates, plain CSS, no client-side framework or component library (ADR-0001)". How components map to it: template partials, plain HTML elements. Dependencies added by this design: none. Anything that seemed to need one is in UX.md Open Questions, owned by the architect.]

## 2. Tokens

Names and roles only; values live in `tokens.css`.

| Token | Role | Notes |
|-------|------|-------|
| `--color-bg`, `--color-surface` | [Page background; cards and inputs] | |
| `--color-surface-raised`, `--color-surface-accent` | [Menus and raised cards; selected rows and highlights] | |
| `--color-border-control` | [Input, select and checkbox borders] | [At least 3:1 against the surface it sits on] |
| `--color-divider` | [Table rules, card edges] | [Decorative: no contrast requirement, no row in §3] |
| `--color-text`, `--color-text-muted`, `--color-heading` | [Body, secondary and heading text] | [Brand "Ink"] |
| `--color-link` | [Link text] | [Why this value and not the brand's, if they differ] |
| `--color-primary`, `--color-primary-hover`, `--color-on-primary` | [Primary action and its text] | |
| `--color-focus` | [Focus indicator] | |
| `--color-{success,warning,danger,info}-{text,bg}` | [Feedback messages, each text on its own background] | |
| `--color-nav-*` | [Navigation background, text, active item, focus] | |
| `--font-family-base`, `--font-family-heading`, `--font-family-mono`, `--font-numeric-table` | [Body and heading stacks; monospace for code, pre and kbd; tabular figures in tables] | [System stack, or the brand font with a system fallback (base and heading only; mono is always the system monospace stack)] |
| `--font-size-xs` … `--font-size-2xl` | [Type scale, 0.75 to 1.875 rem] | |
| `--space-1` … `--space-6` | [Spacing scale] | |
| `--radius-sm`, `--radius-md`, `--radius-lg` | [Radius scale] | |
| `--shadow-sm`, `--shadow-md` | [Raised surfaces, subtle] | |

## 3. Contrast

Every ratio is computed from `tokens.css` with the WCAG 2.1 relative-luminance formula, to two decimals. Required: 4.5 for text; 3 for large text (24 px, or 18.66 px bold), UI component boundaries and focus indicators. Disabled controls (`:disabled`, `[disabled]`, `[aria-disabled]`) are exempt (WCAG 1.4.3) and have no row.

Every row names two tokens defined in `tokens.css`. Start from the approved option's table in `direction/DIRECTIONS.md`, then add a row for every text, border and focus colour on every background that `prototype.css` or a page sets in one rule.

| Foreground | Background | Ratio | Required | Result | Used for |
|------------|------------|-------|----------|--------|----------|
| `--color-text` | `--color-bg` | [n.nn:1] | 4.5 | [Pass / Fail] | [Body text] |
| `--color-text` | `--color-surface-raised` | [n.nn:1] | 4.5 | [Pass] | [Raised cards and menus] |
| `--color-on-primary` | `--color-primary` | [n.nn:1] | 4.5 | [Pass] | [Primary button text] |
| `--color-border-control` | `--color-surface` | [n.nn:1] | 3 | [Pass] | [Input borders] |
| `--color-nav-text` | `--color-nav-bg` | [n.nn:1] | 4.5 | [Pass] | [Navigation] |
| `--color-danger-text` | `--color-danger-bg` | [n.nn:1] | 4.5 | [Pass] | [Refusal and error messages] |
| `--color-[token holding a brand colour]` | `--color-surface` | [n.nn:1] | 4.5 | [Fail] | [Only when that token exists: not used for text; see UX.md Open Questions #n] |

**Brand colours not used for text:** [Each brand colour or pairing that fails a use and that no two tokens carry, with its ratio and question, e.g. "White on Larkspur Sky (#FFFFFF on #2E8BD8): 3.62:1; nothing puts text on Sky (UX.md Open Questions #n)". Never a table row. Or "None".]

## 4. Accessibility Baseline

- **Intent:** [The PRD's WCAG target, e.g. "WCAG 2.2 AA (PRD §9)"; WCAG 2.2 AA with a question to the ba when the PRD names none.]
- **Focus order:** follows the reading order on every screen; focus is never hidden behind a sticky header or overlay.
- **Targets:** pointer targets at least 24 by 24 CSS px (WCAG 2.2, 2.5.8).
- **Enforcement:** [Copied from CONSTRAINTS.md with its row ID, e.g. "M-1: measured, not yet enforced; an automated scan reports, a finding does not fail the build". Or "CONSTRAINTS.md has no accessibility row; see UX.md Open Questions #n".]
- Every control is reachable and operable by keyboard, in reading order, with a visible focus indicator (`--color-focus`, at least 3:1).
- Every control has an accessible name, listed in its screen's element table.
- Colour is never the only cue: states also carry text or an icon with a text alternative.
- Each page has a skip link, landmarks and one `h1`; headings don't skip levels.
- Messages that appear after an action use `role="status"` (outcome) or `role="alert"` (refusal or error).

## 5. Breakpoints

From the PRD's device NFR: "[quote it]".

| Name | Min width | Layout |
|------|-----------|--------|
| [desktop] | [1280 px] | [Layout description] |

[No other breakpoints: state why, e.g. "mobile layouts are out of scope (PRD §3)".]

## 6. Components

| Component | Used on | States | Keyboard and focus | Accessible name from | Stack mapping |
|-----------|---------|--------|--------------------|----------------------|---------------|
| [Primary button] | [SCR-1, SCR-3] | [default, hover, focus, disabled] | [Tab to focus; Enter or Space activates] | [Its visible text] | [`<button>` in a template partial] |

## 7. Patterns

| Pattern | When | Structure | Copy from |
|---------|------|-----------|-----------|
| Empty | [A list with no rows] | [Message with `role="status"`, plus the next action as a link] | [BAC-n, verbatim] |
| Loading | [When, or "Not used: pages are rendered whole on the server"] | | |
| Error | [A stated failure] | [`role="alert"` message at the top of `main`, focusable] | [Edge case n] |
| Permission denied | [A role a BAC excludes] | [Heading and message; no controls for the excluded action] | [BAC-n] |
| Validation | [A form with rules] | [Message next to the field, linked with `aria-describedby`, plus a summary] | [BAC-n, or a question] |

## 8. Brand

[What was taken from the brand source, and every deviation with its reason and question number, e.g. "Larkspur Sky (3.62:1 on white) is not used for text; links use `--color-link` instead (UX.md Open Questions #n)".]
