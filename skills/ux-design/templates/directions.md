# Visual Directions

**Title:** [Product title, as in the PRD]
**Date:** [YYYY-MM-DD]
**Status:** [Direction pending | Approved: option [x], revision [n] (`docs/ux/brand/DIRECTION.md`); this folder is frozen]
**Sources:** `docs/PRD.md` at Status [status]; `docs/ARCHITECTURE.md` at Status [status], Frontend "[Frontend row text]"; `CONSTRAINTS.md` [present / absent]; brand: [`docs/ux/brand/<file>`, or "none supplied: seeds from templates/direction-tokens.css"]
**Compare:** [index.html](index.html)

## 1. Sample Screen

**Screen:** [Name], the default state of [FR-n], flow [F1] step [n].
**Why:** [The main screen of the primary flow; a table-heavy one if possible, because density shows most there.]
**Data:** [The PRD's example values shown (names, dates, numbers, in the PRD's formats); BAC copy shown, verbatim.]

## 2. Inputs

[What each brand file in `docs/ux/brand/` supplied: colours with their intended uses, logo, fonts and their licence, tone, density, navigation. Then the human's answers from a standalone run, verbatim, with the date; or "No answers: not a standalone run". Feedback passed in the prompt (`DIRECTION FEEDBACK:` lines) goes here too, verbatim, with the revision it produced.]

## 3. How the Options Differ

Every pair of options differs on at least two of these axes.

| Axis | A: [name] | B: [name] | C: [name] |
|------|-----------|-----------|-----------|
| Palette | [e.g. slate and blue] | | |
| Type | [system neo-grotesque / humanist / serif headings / brand font] | | |
| Density | [comfortable / compact] | | |
| Navigation | [top / side] | | |
| Shape | [radius scale, shadows] | | |

## 4. Option A: [Option name]

**Revision:** [n]
**Idea:** [One line.]
**Varies:** [The axes on which it differs from the others.]
**Brand followed:** [Which brand inputs it uses and how, e.g. "the primary brand colour for headings and the primary button; the secondary colour only as the 3:1 focus ring, never text (it is under 4.5:1 on white)". Or "No brand input".]
**Font stack:** `[--font-family-base value]`; headings `[--font-family-heading value]`; tables `tabular-nums`.
**Pages:** [a-style.html](a-style.html), [a-screen.html](a-screen.html); tokens [a-tokens.css](a-tokens.css)

### Contrast

Computed from `a-tokens.css` with the WCAG 2.1 relative-luminance formula, to two decimals. Required: 4.5 for text; 3 for large text, UI component boundaries and focus indicators. `--color-divider` is decorative and has no row.

| Foreground | Background | Ratio | Required | Result | Used for |
|------------|------------|-------|----------|--------|----------|
| `--color-text` | `--color-bg` | [n.nn:1] | 4.5 | [Pass] | Body text |
| `--color-on-primary` | `--color-primary` | [n.nn:1] | 4.5 | [Pass] | Primary button text |
| `--color-link` | `--color-surface` | [n.nn:1] | 4.5 | [Pass] | Links |
| `--color-border-control` | `--color-surface` | [n.nn:1] | 3 | [Pass] | Input borders |
| `--color-focus` | `--color-bg` | [n.nn:1] | 3 | [Pass] | Focus ring |
| `--color-nav-text` | `--color-nav-bg` | [n.nn:1] | 4.5 | [Pass] | Navigation |
| `--color-[brand-colour]` | `--color-surface` | [n.nn:1] | 4.5 | [Fail] | [Not used for text; see Open Questions #n] |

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
