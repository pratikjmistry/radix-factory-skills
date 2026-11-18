# Visual Directions

**Title:** Desk Booking — book a hot desk at a Larkspur office
**Date:** 2026-11-10
**Status:** Approved: option b, revision 1 (`docs/ux/brand/DIRECTION.md`); this folder is frozen
**Sources:** `docs/PRD.md` at Status Approved; `docs/ARCHITECTURE.md` at Status Ready for design review, Frontend "Server-rendered HTML with Django templates; plain CSS, no client-side framework, no component library"; `CONSTRAINTS.md` present; brand: `docs/ux/brand/brand.md`
**Compare:** [index.html](index.html)

## 1. Sample Screen

**Screen:** Find a desk, the default state of FR-1, flow F1 step 1.
**Why:** It is the first screen of the primary flow and the one staff use most, and it is a table of desks, where density shows most.
**Data:** Leeds, 8 December 2026: desks L2-14 and L2-15 on floor 2 (PRD §6 and BAC-1).

## 2. Inputs

From `docs/ux/brand/brand.md`: Larkspur Violet (#3E2A8C) for headers and primary buttons; Larkspur Sky (#2E8BD8) for links and secondary buttons; Ink (#1F2328) body text; Mist (#F6F8FA) backgrounds; White (#FFFFFF) cards and inputs; the system sans-serif font stack, no web fonts; body text 16 px, headings in Violet; plain, short sentences, dates as "8 December 2026". No density or navigation preference given.

No answers: not a standalone run.

## 3. How the Options Differ

| Axis | A: Larkspur Clear | B: Larkspur Workspace |
|------|-------------------|-----------------------|
| Palette | Brand palette; Violet bar | Brand palette; Violet sidebar with lavender text |
| Type | Fixed by brand: system sans-serif stack | Fixed by brand: system sans-serif stack |
| Density | Comfortable | Compact |
| Navigation | Top | Side |
| Shape | Small radii (2, 4, 8 px) | Softer radii (4, 6, 10 px) |

## 4. Option A: Larkspur Clear

**Revision:** 1
**Idea:** Top navigation in a Violet bar, comfortable spacing and small radii, in the brand's system sans-serif stack.
**Varies:** navigation, density, shape
**Brand followed:** Violet for headings, the primary button and the navigation bar; Ink on Mist and White; Sky only as the focus ring (3.40:1 on Mist), never text (3.62:1 on White fails 4.5:1); links use `--color-link` instead.
**Font stack:** `system-ui, -apple-system, "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`; tables `tabular-nums`.
**Pages:** [a-style.html](a-style.html), [a-screen.html](a-screen.html); tokens [a-tokens.css](a-tokens.css)

### Contrast

Computed from `a-tokens.css` with the WCAG 2.1 relative-luminance formula. `--color-divider` is decorative and has no row.

| Foreground | Background | Ratio | Required | Result | Used for |
|------------|------------|-------|----------|--------|----------|
| `--color-text` | `--color-bg` | 14.84:1 | 4.5 | Pass | Body text on Mist |
| `--color-text` | `--color-surface` | 15.80:1 | 4.5 | Pass | Text in cards, inputs and tables |
| `--color-text` | `--color-surface-raised` | 15.80:1 | 4.5 | Pass | Menu text |
| `--color-text` | `--color-surface-accent` | 13.49:1 | 4.5 | Pass | Selected rows |
| `--color-text-muted` | `--color-surface` | 6.39:1 | 4.5 | Pass | Table headers, captions |
| `--color-heading` | `--color-bg` | 10.30:1 | 4.5 | Pass | Headings (Larkspur Violet) |
| `--color-link` | `--color-bg` | 5.73:1 | 4.5 | Pass | Links on Mist |
| `--color-link` | `--color-surface` | 6.10:1 | 4.5 | Pass | Links on White |
| `--color-on-primary` | `--color-primary` | 10.97:1 | 4.5 | Pass | Primary button text |
| `--color-on-primary` | `--color-primary-hover` | 12.72:1 | 4.5 | Pass | Primary button, hover and pressed |
| `--color-primary` | `--color-surface` | 10.97:1 | 4.5 | Pass | Secondary button text |
| `--color-border-control` | `--color-surface` | 4.55:1 | 3 | Pass | Input borders |
| `--color-border-control` | `--color-bg` | 4.27:1 | 3 | Pass | Input borders on Mist |
| `--color-focus` | `--color-bg` | 3.40:1 | 3 | Pass | Focus ring (Larkspur Sky) |
| `--color-focus` | `--color-surface` | 3.62:1 | 4.5 | Fail | Larkspur Sky as text: not used for text (Open Questions #1) |
| `--color-success-text` | `--color-success-bg` | 4.70:1 | 4.5 | Pass | Success messages |
| `--color-warning-text` | `--color-warning-bg` | 4.58:1 | 4.5 | Pass | Warnings |
| `--color-danger-text` | `--color-danger-bg` | 5.75:1 | 4.5 | Pass | Refusals and errors |
| `--color-info-text` | `--color-info-bg` | 5.44:1 | 4.5 | Pass | Information |
| `--color-nav-text` | `--color-nav-bg` | 10.97:1 | 4.5 | Pass | Navigation (White on Violet) |
| `--color-nav-active-text` | `--color-nav-active-bg` | 12.72:1 | 4.5 | Pass | Current navigation item |
| `--color-nav-focus` | `--color-nav-bg` | 10.97:1 | 3 | Pass | Focus ring in the navigation |
| `--color-proto-text` | `--color-proto-bg` | 14.66:1 | 4.5 | Pass | Prototype banner (review aid) |

### Revision Log

| Revision | Date | Change | Asked by |
|----------|------|--------|----------|
| 1 | 2026-11-10 | First version | — |

## 5. Option B: Larkspur Workspace

**Revision:** 1
**Idea:** Side navigation in a Violet sidebar, compact spacing and softer corners, in the brand's system sans-serif stack.
**Varies:** navigation, density, shape
**Brand followed:** Violet for headings, the primary button and the sidebar; Ink on Mist and White; Sky only as the focus ring, never text; links use `--color-link` instead.
**Font stack:** `system-ui, -apple-system, "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`; tables `tabular-nums`.
**Pages:** [b-style.html](b-style.html), [b-screen.html](b-screen.html); tokens [b-tokens.css](b-tokens.css)

### Contrast

Computed from `b-tokens.css` with the WCAG 2.1 relative-luminance formula. `--color-divider` is decorative and has no row.

| Foreground | Background | Ratio | Required | Result | Used for |
|------------|------------|-------|----------|--------|----------|
| `--color-text` | `--color-bg` | 14.84:1 | 4.5 | Pass | Body text on Mist |
| `--color-text` | `--color-surface` | 15.80:1 | 4.5 | Pass | Text in cards, inputs and tables |
| `--color-text` | `--color-surface-raised` | 15.80:1 | 4.5 | Pass | Menu text |
| `--color-text` | `--color-surface-accent` | 13.49:1 | 4.5 | Pass | Selected rows |
| `--color-text-muted` | `--color-surface` | 6.39:1 | 4.5 | Pass | Table headers, captions |
| `--color-heading` | `--color-bg` | 10.30:1 | 4.5 | Pass | Headings (Larkspur Violet) |
| `--color-link` | `--color-bg` | 5.73:1 | 4.5 | Pass | Links on Mist |
| `--color-link` | `--color-surface` | 6.10:1 | 4.5 | Pass | Links on White |
| `--color-on-primary` | `--color-primary` | 10.97:1 | 4.5 | Pass | Primary button text |
| `--color-on-primary` | `--color-primary-hover` | 12.72:1 | 4.5 | Pass | Primary button, hover and pressed |
| `--color-primary` | `--color-surface` | 10.97:1 | 4.5 | Pass | Secondary button text |
| `--color-border-control` | `--color-surface` | 4.55:1 | 3 | Pass | Input borders |
| `--color-border-control` | `--color-bg` | 4.27:1 | 3 | Pass | Input borders on Mist |
| `--color-focus` | `--color-bg` | 3.40:1 | 3 | Pass | Focus ring (Larkspur Sky) |
| `--color-focus` | `--color-surface` | 3.62:1 | 4.5 | Fail | Larkspur Sky as text: not used for text (Open Questions #1) |
| `--color-success-text` | `--color-success-bg` | 4.70:1 | 4.5 | Pass | Success messages |
| `--color-warning-text` | `--color-warning-bg` | 4.58:1 | 4.5 | Pass | Warnings |
| `--color-danger-text` | `--color-danger-bg` | 5.75:1 | 4.5 | Pass | Refusals and errors |
| `--color-info-text` | `--color-info-bg` | 5.44:1 | 4.5 | Pass | Information |
| `--color-nav-text` | `--color-nav-bg` | 8.28:1 | 4.5 | Pass | Navigation (Lavender on Violet) |
| `--color-nav-active-text` | `--color-nav-active-bg` | 12.72:1 | 4.5 | Pass | Current navigation item |
| `--color-nav-focus` | `--color-nav-bg` | 10.97:1 | 3 | Pass | Focus ring in the navigation |
| `--color-proto-text` | `--color-proto-bg` | 14.66:1 | 4.5 | Pass | Prototype banner (review aid) |

### Revision Log

| Revision | Date | Change | Asked by |
|----------|------|--------|----------|
| 1 | 2026-11-10 | First version | — |

## 6. Open Questions

| # | Question | Owner | Blocking? |
|---|----------|-------|-----------|
| 1 | Larkspur Sky (#2E8BD8) is 3.62:1 on White and 3.40:1 on Mist, under the 4.5:1 text minimum, so no option uses it for links or button text; it is the focus ring only. Is a darker link blue acceptable? | Ines Calder, Marketing (brand contact) | No |

## 7. How to Approve

Approved: option b, revision 1, in `docs/ux/brand/DIRECTION.md`. This folder is frozen; to revise it, clear the approval line.
