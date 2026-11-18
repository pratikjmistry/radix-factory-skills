# Visual Directions

**Title:** [Product title, as in the PRD]
**Date:** [YYYY-MM-DD]
**Status:** [Direction pending | Approved: option [x], revision [n] (`docs/ux/brand/DIRECTION.md`); this folder is frozen]
**Sources:** `docs/PRD.md` at Status [status]; `docs/ARCHITECTURE.md` at Status [status], Frontend "[Frontend row text]"; `CONSTRAINTS.md` [present / absent]; brand: [`docs/ux/brand/<file>`, or "none supplied: seeds from templates/direction-tokens.css"]
**Compare:** [index.html](index.html)

## 1. Sample Screen

**Screen:** [Name], the default state of [FR-n], flow [F1] step [n].
**Why:** [The main screen of the primary flow; a table-heavy one if possible, because density shows most there.]
**Data:** [The PRD's example values shown (names, dates, numbers, in the PRD's formats); BAC copy shown, verbatim; any padded rows, each marked illustrative, e.g. "desks L2-15, L3-02 (illustrative)".]

## 2. Inputs

[What each brand file in `docs/ux/brand/` supplied: colours with their intended uses, logo, fonts and their licence, tone, density, navigation. Then the human's answers from a standalone run, verbatim, with the date; or "No answers: not a standalone run". Feedback passed in the prompt (`DIRECTION FEEDBACK:` lines) goes here too, verbatim, with the revision it produced.]

## 3. How the Options Differ

Every pair of options differs on at least two of these axes. An axis the brand fixes (its font or stack, its colour roles) reads "fixed by brand: [what]" in every column and is not counted; the pairs then differ on at least two of the others.

| Axis | A: [name] | B: [name] | C: [name] |
|------|-----------|-----------|-----------|
| Palette | [e.g. slate and blue, or "fixed by brand: Violet leads"] | | |
| Type | [system neo-grotesque / humanist / serif headings, only with no brand font; else "fixed by brand: <stack>"] | | |
| Density | [comfortable / compact] | | |
| Navigation | [top / side] | | |
| Shape | [radius scale; borders or shadows] | | |
| Accent usage | [e.g. lead colour on the header bar, or only on primary actions] | | |
| Shell layout | [e.g. full-width header, sidebar with a narrow content column] | | |

## 4. Option A: [Option name]

**Revision:** [n]
**Idea:** [One line.]
**Varies:** [The axes on which it differs from the others.]
**Brand followed:** [Which brand inputs it uses and how, e.g. "the primary brand colour for headings and the primary button; the secondary colour only as the 3:1 focus ring, never text (it is under 4.5:1 on white)". Or "No brand input".]
**Font stack:** `[--font-family-base value]`; headings `[--font-family-heading value]`; tables `tabular-nums`.
**Pages:** [a-style.html](a-style.html), [a-screen.html](a-screen.html); tokens [a-tokens.css](a-tokens.css)

### Contrast

Computed from `a-tokens.css` with the WCAG 2.1 relative-luminance formula, to two decimals. Required: 4.5 for text; 3 for large text, UI component boundaries and focus indicators. `--color-divider` is decorative and has no row. Disabled controls (`:disabled`, `[disabled]`, `[aria-disabled]`) are exempt (WCAG 1.4.3) and have no row.

Every row names two tokens, both defined in `a-tokens.css`. There is a row for every text, border and focus colour on every background it is set on in `direction.css` and in each page, rule by rule: a rule that sets `color` and `background-color` together needs its exact pair here. The rows below are the pairs the template style page uses; keep each one that `direction.css` sets, and add one for every other pair it or a page sets.

| Foreground | Background | Ratio | Required | Result | Used for |
|------------|------------|-------|----------|--------|----------|
| `--color-text` | `--color-bg` | [n.nn:1] | 4.5 | [Pass] | Body text (`body`) |
| `--color-text` | `--color-surface` | [n.nn:1] | 4.5 | [Pass] | Cards, inputs, selects, tables (`.card`, `input`, `select`, `.data-table`) |
| `--color-text` | `--color-surface-raised` | [n.nn:1] | 4.5 | [Pass] | Raised cards and the menu (`.card--raised`, `.menu ul`) |
| `--color-text` | `--color-surface-accent` | [n.nn:1] | 4.5 | [Pass] | Selected rows (`.is-selected`) |
| `--color-text-muted` | `--color-bg` | [n.nn:1] | 4.5 | [Pass] | Secondary text on the page (`.lede`) |
| `--color-text-muted` | `--color-surface` | [n.nn:1] | 4.5 | [Pass] | Table headers, captions (`th`, `caption`) |
| `--color-heading` | `--color-bg` | [n.nn:1] | 4.5 | [Pass] | Headings (`h1`–`h3`) |
| `--color-link` | `--color-bg` | [n.nn:1] | 4.5 | [Pass] | Links on the page |
| `--color-link` | `--color-surface` | [n.nn:1] | 4.5 | [Pass] | Links in cards and tables |
| `--color-on-primary` | `--color-primary` | [n.nn:1] | 4.5 | [Pass] | Primary button (`.btn--primary`) |
| `--color-on-primary` | `--color-primary-hover` | [n.nn:1] | 4.5 | [Pass] | Primary button, hover and pressed (`.is-hover`, `.is-active`) |
| `--color-primary` | `--color-surface` | [n.nn:1] | 4.5 | [Pass] | Secondary button (`.btn--secondary`) |
| `--color-border-control` | `--color-surface` | [n.nn:1] | 3 | [Pass] | Input, select and checkbox borders |
| `--color-focus` | `--color-bg` | [n.nn:1] | 3 | [Pass] | Focus ring on the page (`.is-focus`, `:focus-visible`) |
| `--color-focus` | `--color-surface` | [n.nn:1] | 3 | [Pass] | Focus ring in cards and fields |
| `--color-success-text` | `--color-success-bg` | [n.nn:1] | 4.5 | [Pass] | Success notice (`.notice--success`) |
| `--color-warning-text` | `--color-warning-bg` | [n.nn:1] | 4.5 | [Pass] | Warning notice (`.notice--warning`) |
| `--color-danger-text` | `--color-danger-bg` | [n.nn:1] | 4.5 | [Pass] | Refusal notice (`.notice--danger`) |
| `--color-danger-text` | `--color-surface` | [n.nn:1] | 4.5 | [Pass] | Validation message (`.field-message`) |
| `--color-info-text` | `--color-info-bg` | [n.nn:1] | 4.5 | [Pass] | Information notice (`.notice--info`) |
| `--color-nav-text` | `--color-nav-bg` | [n.nn:1] | 4.5 | [Pass] | Header and navigation (`.site-header`, `.site-nav`) |
| `--color-nav-active-text` | `--color-nav-active-bg` | [n.nn:1] | 4.5 | [Pass] | Current navigation item (`[aria-current="page"]`) |
| `--color-nav-focus` | `--color-nav-bg` | [n.nn:1] | 3 | [Pass] | Focus ring in the navigation |
| `--color-proto-text` | `--color-proto-bg` | [n.nn:1] | 4.5 | [Pass] | Prototype banner (review aid) |
| `--color-[token holding a brand colour]` | `--color-surface` | [n.nn:1] | 4.5 | [Fail] | [Only when that token exists, e.g. a focus colour: not used for text; Open Questions #n] |

**Brand colours not used for text:** [Each brand colour, or brand pairing, that fails a use and that no two tokens carry, with its computed ratio and the question raised, e.g. "White on Larkspur Sky (#FFFFFF on #2E8BD8): 3.62:1, under 4.5, so no button, banner or badge puts text on Sky (Open Questions #1)". Never a row in the table above: the table holds token pairs only. Or "None".]

### Revision Log

| Revision | Date | Change | Asked by |
|----------|------|--------|----------|
| 1 | [YYYY-MM-DD] | First version | — |

## 5. Option B: [Option name]

[Same fields, contrast table and revision log as option A.]

## 6. Option C: [Option name]

[Same again, or delete this section when there are two options.]

## 7. Open Questions

| # | Question | Owner | Blocking? |
|---|----------|-------|-----------|
| 1 | [e.g. The brand's link colour fails 4.5:1 on white; every option keeps it off text. Confirm?] | [Brand contact, or the PRD's approver (via the BA)] | [No] |

## 8. How to Approve

Ask for changes first: a change revises the option in place and adds a row to its revision log. To approve, the human saves `docs/ux/brand/DIRECTION.md` (the agent never writes it):

```
# Visual direction approval
Approved direction: [x]
Revision: [n]
Approved by: [name, role]
Date: [YYYY-MM-DD]
```

The revision must be the one on the option's pages. After approval this folder is frozen; to revise it, the human clears the approval line.
