---
name: ux-design
description: Designs the user experience of a product with a user interface from its PRD and the user-interface technology the architecture chose. First shows two or three visual direction options, each a style page and one PRD screen, and designs no screen until the human approves one. Then classifies every functional requirement as a screen, email, background job or non-UI, and writes docs/ux/ with a screen inventory, a storyboard per user flow, a design system with tokens and a contrast table, per-screen specs with element tables, and a clickable static HTML/CSS prototype for design review. Use when a PRD is approved or in review and screens, user flows, wireframes or a design system must be designed before UI development; when visual directions or a look and feel must be shown and approved before the screens are designed; when the architecture names the user-interface technology and a UX designer must turn the requirements into screens; or when a non-functional prototype is needed for a design review.
---

# UX Design

## Overview

The PRD says what users must be able to do. The architecture says what the interface is built with. This skill decides what users see: which requirements need a screen, which states each screen has, what every element is called, and how the screens join up into the PRD's flows. Reviewers judge the design from a clickable prototype. The developer builds from the screen specs, and test automation finds elements by the role and accessible name in the element tables. So an element with no requirement behind it is a feature nobody asked for, and a renamed button breaks every test that looks for it.

How the product looks is agreed before any screen is designed. The skill first builds two or three visual directions, each shown on a style page and on the same PRD screen, and stops. Screens are designed only once the human has approved one option in `docs/ux/brand/DIRECTION.md`. Otherwise the neutral defaults ship unseen, and restyling dozens of finished pages costs more than choosing first.

This skill writes, under `docs/ux/` only:

| File | Template | Holds |
|---|---|---|
| `direction/index.html` | [templates/direction-index.html](templates/direction-index.html) | The comparison page: one card per option, in that option's tokens, with its revision and how to approve |
| `direction/DIRECTIONS.md` | [templates/directions.md](templates/directions.md) | Per option: idea, axes, brand followed, font stack, contrast table, revision log; the sample screen and why; inputs |
| `direction/<x>-tokens.css` | [templates/direction-tokens.css](templates/direction-tokens.css) | All of option x's values, scoped under `.dir-<x>` (x = a, b, c) |
| `direction/direction.css` | — | Shared component and layout styles, using `var(--…)` only |
| `direction/<x>-style.html` | [templates/direction-style.html](templates/direction-style.html) | Option x's style page: sections `palette`, `type`, `buttons`, `fields`, `table`, `cards`, `shell` |
| `direction/<x>-screen.html` | [templates/direction-screen.html](templates/direction-screen.html) | The sample PRD screen in option x |
| `UX.md` | [templates/ux.md](templates/ux.md) | Status, sources, FR classification, screen inventory (`SCR-n`), navigation, storyboard per flow, emails and background behaviour, Open Questions |
| `DESIGN-SYSTEM.md` | [templates/design-system.md](templates/design-system.md) | §0 Direction, stack target, tokens (names and roles), contrast table, accessibility baseline, breakpoints, components, patterns, brand |
| `screens/scr-NN-<slug>.md` | [templates/screen.md](templates/screen.md) | One per screen: roles, states, element table, copy, example data |
| `prototype/tokens.css` | [templates/tokens.css](templates/tokens.css) | Every design value: the approved option's tokens re-scoped to `:root`. The only prototype file that holds one. |
| `prototype/prototype.css` | — | Layout and component styles, rebuilt from `direction.css`, using `var(--…)` only |
| `prototype/scr-NN-<slug>--<state>.html` | [templates/page.html](templates/page.html) | One static page per screen state |
| `prototype/index.html` | [templates/index.html](templates/index.html) | The storyboard: every flow in order, then the screens no flow uses |

It reads these sources and edits none of them. When two disagree, the higher one wins:

1. `docs/PRD.md`
2. `CONSTRAINTS.md`
3. `docs/ARCHITECTURE.md` and its ADRs (`docs/adr/`)

It also reads `docs/ux/brand/`, the human's input, and never writes there: the brand files ([templates/brand.md](templates/brand.md) is the form the human fills in), fonts in `brand/fonts/`, and `brand/DIRECTION.md`, the human's approval of one option ([templates/direction-approval.md](templates/direction-approval.md)).

## When to Use

- A PRD is `Approved` or `In Review`, the architecture's Frontend row names a UI stack, and the screens must be designed before development
- Two or three visual directions must be shown, and one approved, before any screen is designed
- A design review needs a clickable prototype of the PRD's flows
- Someone asks which requirements need a screen and which are only an email or a background job
- The PRD changed after `docs/ux/` was written, or a newly approved direction must restyle it (update mode)

**When NOT to use:**

- The PRD is `Draft` or missing: requirements come first (`write-prd`)
- Choosing the front-end framework or a component library: `solution-architecture`
- Building or fixing real components, such as making a modal trap focus: `frontend-ui-engineering`
- Shaping a rough product idea: `idea-refine`
- Deriving test scenarios: `test-plan`

## Terms

PRD terms (FR, BAC, Shared Contract, NFR) are used as defined in `write-prd`'s glossary. `N-x` and other row IDs are rows in `CONSTRAINTS.md`.

| Term | Meaning |
|---|---|
| **Class** | How an FR reaches users. `Screen`: users see or do something on a page; names its `SCR-n`. `Email`: its only output a user sees is an email; it gets no screen. `Background`: it happens without a user action (a scheduled job, a sync); if its effect shows on a page, that page's FR has the screen. `Non-UI`: no user-facing output of its own (sign-in through an identity provider, retention, audit). An FR with two outputs takes two classes, for example `Screen + Email`. |
| **SCR-n** | A screen: one page or view in the stack's terms. IDs are sequential and never renumbered or reused. A dropped screen is `Withdrawn` with a reason. |
| **State** | One way a screen can look: `default`, `empty`, `confirm`, `done`, `refused`, `permission-denied`, `validation`, `error`, `loading` and so on, named in kebab-case. A state exists because a BAC, an edge case or a pattern needs it. |
| **Element table** | Per screen: each interactive or meaningful element with its role (as the browser exposes it: `button`, `link`, `heading`, `textbox`, `table`, `status`, `alert`), its accessible name, and its exact text. The developer builds these names and test automation finds elements by them. |
| **Token** | A named design value (`--color-text`, `--space-3`) defined in a tokens file |
| **Option** | One visual direction, lettered `a`, `b` or `c`: its tokens, style page and sample screen in `docs/ux/direction/` |
| **Axis** | One way options differ: palette, type, density, navigation (top or side), shape (radius, borders or shadows), accent usage, shell layout. Anything the brand fixes (its font stack, its colour roles) is not an axis. |
| **Revision** | An option's version number, starting at 1 and raised by every change to it. Its pages carry it in `<meta name="direction-revision">`. |
| **Approval** | `docs/ux/brand/DIRECTION.md`, written by the human: the approved option's letter and the revision they saw |

## The Process

### Step 1: Check the statuses and the direction approval

Read the **Status** of `docs/PRD.md`, the **Status** of `docs/ARCHITECTURE.md` and its Technology Stack **Frontend** row, and `docs/ux/brand/DIRECTION.md`, before anything else.

| Input state | What this skill does | Highest `UX.md` status |
|---|---|---|
| PRD `Draft`, missing, or no status | **Refuse.** Write nothing under `docs/ux/`. Tell the human the PRD must reach review first, and route them to the BA (`write-prd`). | — |
| No `docs/ARCHITECTURE.md`, no Frontend row, or the row is blank or a placeholder | **`BLOCKED: front-end stack not decided`.** Write nothing. Route to the architect (`solution-architecture`). | — |
| Frontend row reads `None (no user interface)` | **`BLOCKED: no user interface`.** Write nothing. | — |
| An approval line names an option, but its `Revision:` is missing or isn't the revision on that option's pages | **`BLOCKED: direction approval does not match`.** Write nothing. Tell the human which revision the approval names and which the pages show; they correct `DIRECTION.md`. | — |
| No valid approval (below) | **Direction stage only.** Run Steps 2 and 2a, write only under `docs/ux/direction/`, and report `UX design: Direction pending`. No `UX.md`, `DESIGN-SYSTEM.md`, `screens/` or `prototype/`; in update mode the existing ones stay untouched. | — |
| PRD `In Review` or `Ready for approval` | Draft. A screen or state is `Blocked (PRD OQ n)` when a blocking open question names its FR, one of its BACs, or its flow step. A blocked screen keeps its inventory row and gets no pages. | `Draft` |
| Architecture below `Ready for design review`, Frontend named | Draft. Mark the stack mapping `provisional`. | `Draft` |
| Any blocking question in `UX.md`'s Open Questions (Step 9's rule) | Draft. Each screen or state it names is `Blocked (UX OQ n)`, keeps its inventory row and gets no page. | `Draft` |
| PRD `Approved`, architecture at `Ready for design review` or later, valid approval, no blocking question in the PRD or `UX.md` | Full run | `Ready for review` |

Check the rows from the top. The first four stop the run: report that one line and its route, and stop, with no files and no checklist. The direction stage runs when none of them applies and there is no valid approval. Otherwise apply every row that applies; the lowest ceiling wins.

**A valid approval** is `docs/ux/brand/DIRECTION.md` when all of these hold:

- it is a regular file, not a symlink;
- exactly one line matches `Approved direction: <x>` (the whole line, x one of `a`, `b`, `c`, case-insensitive), and no other line starts with `Approved direction:`;
- `docs/ux/direction/<x>-style.html` exists;
- its `Revision:` line equals that page's `direction-revision` (otherwise it is the BLOCKED row above).

Anything else is not approved: a missing file, a malformed or duplicated line, an option with no page. Fail closed: never read an intention into a malformed file.

Once the approval is valid, `docs/ux/direction/` is **frozen**: write nothing there. A change of direction needs the human to clear the approval line, which reopens the direction stage.

Never set `Approved`. The design review is the human's gate.

If `docs/ux/UX.md` already exists and the approval is valid, you are in **update mode**: keep every `SCR-n`, mark the screens of withdrawn FRs `Withdrawn` (and delete their pages), give new screens the next free number, unblock screens whose questions were resolved, and re-run Steps 2 to 9. If the existing design predates the approval (`DESIGN-SYSTEM.md` has no §0 for this option and revision), restyle it: Step 5's carry-over, then the approved shell on every page. Element tables, `SCR-n` IDs and BAC copy don't change in a restyle.

### Step 2: Read what must be designed

From the files, list:

- **PRD:** every FR and BAC (with each BAC's quoted copy), every user flow step in order, the personas and what each role may see or do, the Non-Negotiables, every NFR about devices, accessibility and how dates or numbers are written, every edge case, and every blocking open question with the IDs it names
- **`CONSTRAINTS.md`:** the precedence block and the accessibility row, if any, with its ID and enforcement level
- **Architecture and ADRs:** the Frontend row and its ADR, what the stack rules out (for example "server-rendered pages only"), and any component library it names
- **`docs/ux/brand/`:** colours and their intended uses, logo, fonts and their licence, references, tone, density, navigation, and `DIRECTION.md`. If there is no brand input, the options start from the seeds in [templates/direction-tokens.css](templates/direction-tokens.css), and a non-blocking question goes to the brand owner (the PRD's approver, via the BA).

### Step 2a: Agree the visual direction

Runs only when Step 1 found no valid approval. Every file goes directly in `docs/ux/direction/` (no subfolders) and is `.md`, `.html`, `.css` or `.svg`. Copy the templates listed in the Overview.

1. **Choose the sample screen:** the default state of the main screen in the primary flow, a table-heavy one if possible, because density shows most there. Every option shows the same screen, filled with the PRD's example data under Step 6's example-data rule (padded rows listed as illustrative in `DIRECTIONS.md`) and its BACs' quoted copy verbatim. Name it by FR and flow step (screens are not numbered yet) and say in `DIRECTIONS.md` why it was chosen.
2. **Build two or three options.** Every pair differs on at least two axes, and `DIRECTIONS.md` names them. With brand input, every option stays inside the brand: each brand colour keeps its intended role where it passes contrast, a brand colour that fails a use is never used for that use in any option (Step 5's rule), and the brand's font or stack is followed. **Whatever the brand fixes is not an axis:** a font or font stack it names (including "the system sans-serif stack") is every option's `--font-family-base` and `--font-family-heading`, and colour roles it assigns are kept in every option. When the brand fixes type, palette or both, every pair still differs on at least two of the axes it leaves open: density, navigation (top or side), shape (radius, borders or shadows), accent usage (how much and where the lead colour appears, which passing brand colour leads), and shell layout (header, sidebar, content width). Type and palette rows in `DIRECTIONS.md`'s axis table then read "fixed by brand" and are never counted. With no brand input, start from the three seeds, which already differ on every axis.
3. **Tokens.** One `<x>-tokens.css` per option, every rule scoped under `.dir-<x>`, never `:root`, so `index.html` can show the options side by side. Every option defines the same token names, those in [templates/tokens.css](templates/tokens.css). Two border tokens: `--color-border-control` for inputs (at least 3:1) and `--color-divider` for table rules and card edges (decorative, kept light; a heavy rule on every card and row is what makes a design look dated). The token files are the only place a value appears: `direction.css` and the pages use `var(--…)` only, define no custom property and have no `style=""`. `direction.css` sets colour and background again on each `.dir-<x>` card, so every card resolves its own option's tokens.
4. **Fonts.** System stacks only, with `tabular-nums` in tables. Three font tokens: `--font-family-base` (body), `--font-family-heading` and `--font-family-mono` (the system monospace stack, for `code`, `pre` and `kbd`). Every `font-family` in `direction.css`, `prototype.css` and the pages is `var(--font-family-…)`, monospace included: `code, pre, kbd { font-family: var(--font-family-mono); }`, never a raw `ui-monospace, Menlo, …` stack. When the brand names a font or stack, every option uses exactly that, for headings and body (the brand font is base and heading only; `--font-family-mono` stays the system monospace stack), and the seed stacks don't apply: "the system sans-serif stack" is the neo-grotesque one (`system-ui, -apple-system, "Segoe UI Variable Text", …, sans-serif`), never the humanist or serif seeds. Only with no brand font does each option take a distinct seed stack: neo-grotesque (`system-ui, "Segoe UI Variable Text", …`), humanist (`"Avenir Next", "Segoe UI", …`) or serif headings (`ui-serif, Charter, Cambria, …`). A licensed brand font is used only from files the human put in `docs/ux/brand/fonts/`, through `@font-face` with a relative `url(../brand/fonts/…)` and a system fallback, and it is a new dependency, so it becomes a question for the architect. Never a remote font: the pages open from disk, and you can't make a font file.
5. **Pages.** Per option, `<x>-style.html` with all seven section ids (`palette`, `type`, `buttons` in every state, `fields` with text, select, checkbox and validation, `table`, `cards`, `shell` with header, navigation and a `<details>`/`<summary>` menu, which needs no script), and `<x>-screen.html`, the sample screen in that option's shell. Then `index.html`, one card per option in its own tokens, linking both of its pages. Every page carries the banner and the option's `direction-option` and `direction-revision` meta tags. Step 7's rules apply: no script, no event handlers, no `http(s)://`, relative links that resolve.
6. **Contrast per option.** In each option's section of `DIRECTIONS.md`, a contrast table computed from that option's tokens with Step 5's formula. Add a row for every text/background pair in `direction.css` and in each style and screen page: go through them rule by rule, and wherever one rule sets `color` and `background-color` (or `background`), its exact token pair needs a row. The template's rows are the pairs its style page uses, including `.menu ul` and `.card--raised` on `--color-surface-raised`; keep the ones you use and add the rest. Also add a row for every control-border, focus and navigation pair. Step 5's rules for real token pairs, failing brand colours and disabled controls apply.
7. **Revisions.** Each option starts at revision 1. Feedback names an option ("B: warmer, side navigation"): revise that option in place, raise its revision on its pages, its index card and its `DIRECTIONS.md` section, and log the feedback verbatim in its revision log. A revised option keeps its letter, and there are never more than three. Feedback comes from the human's answers in a standalone run, or as `DIRECTION FEEDBACK:` lines in the prompt, recorded under Inputs.
8. **The approval is the human's.** Never write `DIRECTION.md` or anything else in `docs/ux/brand/`. Give the human its exact text, with the option's letter and current revision ([templates/direction-approval.md](templates/direction-approval.md)). There is no "approve with changes": a change goes through a new revision, and the human approves that revision.

Then run Step 10 in direction mode and stop.

**Asking the human: standalone runs only.** Ask questions only when the prompt that started the run says it is standalone, with the human there to answer. Otherwise (run by another agent, or told nobody is available) ask nothing: build the options from the files, put gaps in `DIRECTIONS.md`'s Open Questions, and stop with `Direction pending`. In a standalone run:

1. If `docs/ux/brand/` is empty or missing, first ask for brand input: colours, logo, fonts and their licence, products they like and dislike, density and navigation. Point them to [templates/brand.md](templates/brand.md) for anything they'd rather write down. Record their answers verbatim under Inputs in `DIRECTIONS.md`.
2. Build the options, then ask one question: Refine A / Refine B / Refine C / Approve one. Free text revises the option it names (item 7), then ask again.
3. On "Approve <x>", ask for the approver's name and role if you don't have them, then print one ready-to-run shell block for the human to paste once. It writes the four lines of [templates/direction-approval.md](templates/direction-approval.md) (option x, its current revision n, the name and role, today's date) through a quoted heredoc, so nothing in it is expanded, and commits the file:
   ```sh
   mkdir -p docs/ux/brand && cat > docs/ux/brand/DIRECTION.md <<'EOF'
   # Visual direction approval
   Approved direction: <x>
   Revision: <n>
   Approved by: <name, role>
   Date: <YYYY-MM-DD>
   EOF
   git add docs/ux/brand/DIRECTION.md && git commit -m "Approve visual direction <x> revision <n>"
   ```
   Never run it, and never write the file another way: the human runs the block, and the commit is their record.
4. When the file exists, re-run Step 1 in the same session. With a valid approval, carry on with the full run.

### Step 3: Classify every FR

Fill the FR classification table in `UX.md`: one row per FR, its class, its screens, and a reason. A reason says what the user sees: "only output is the confirmation email (BAC-5)", not "Email".

- Don't invent a screen for an `Email` or `Background` FR to make the prototype look complete. Record what the user receives in `UX.md`'s emails and background section, with any quoted subject or copy verbatim.
- An FR that no flow uses (often an admin FR) still gets a screen when users act on it. The storyboard lists it under "Screens no flow uses", with how it is reached.

### Step 4: Inventory the screens and their states

For each `Screen` FR, decide the screens and fill the inventory: `SCR-n`, name, FRs, BACs and edge cases, roles, states, spec link and status.

- **Every screen traces to an FR, and every element traces to an FR or BAC.** A flow step that names no FR, such as "they narrow the list to one floor", is not designed. It becomes a non-blocking routed question to the PRD's approver (via the BA), and its storyboard row reads `Not designed: no FR (Open Questions #n)`.
- **States come from the requirements.** Each BAC outcome a user sees is a state or part of one. Add the states the patterns need where they apply: `empty` for a list that can be empty, `permission-denied` for a role a BAC or Non-Negotiable excludes, `validation` for a form with rules, `error` for a stated failure. Name the BAC or edge case that needs each state.
- **Per-role visibility.** A BAC that says one role can't do something means that role's view has no control for it, and a `permission-denied` state when they reach the screen.
- **Respect the stack.** A server-rendered stack has no script-driven dialog: a confirmation is its own page or state, as the architecture's ADR describes.

### Step 5: Write the design system

Copy [templates/design-system.md](templates/design-system.md) to `docs/ux/DESIGN-SYSTEM.md`. Carry the approved option x over:

1. Copy `docs/ux/direction/<x>-tokens.css` to `docs/ux/prototype/tokens.css`, with `.dir-<x>` replaced by `:root` and every value unchanged. A token the option never needed may be added, with its reason in §0; an option value is never changed here. A value that must change goes back through a new revision, which needs the human to clear the approval.
2. Rebuild `prototype/prototype.css` from `direction.css`: the same component rules, plus what the screens need, `var(--…)` only.
3. Recompute the contrast table (below) from the new `tokens.css`.
4. The app shell in `<x>-style.html#shell` (header, top or side navigation, `<details>` menu) becomes the shell of every page.
5. Fill §0 Direction: quote `DIRECTION.md`, and name the option, its revision and the files carried over.

Then:

- **Tokens.** Tokens are named by role (`--color-link`), not by hue. Every value lives in `tokens.css` only. `DESIGN-SYSTEM.md` names tokens and their roles; it never copies a value, so the two can't drift.
- **Contrast table.** For every text colour on every background it is used on, and every UI boundary or focus colour, compute the ratio from `tokens.css` with the WCAG 2.1 formula. Every row names two real tokens. A brand pairing no two tokens carry (white on a brand colour nothing uses as a background, say) is not a row: list it under **Brand colours not used for text**, a note below the table, with its ratio and question. Text in disabled controls (`:disabled`, `[disabled]`, `[aria-disabled]`) is exempt from contrast under WCAG 2.1 SC 1.4.3 and needs no row; every other pair the CSS sets does. For each channel `c = value / 255`, linearise: `c ≤ 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ^ 2.4`. Then `L = 0.2126 R + 0.7152 G + 0.0722 B`, and `ratio = (L_lighter + 0.05) / (L_darker + 0.05)`. Write it to two decimals. Required: 4.5 for text, 3 for large text (24 px, or 18.66 px bold) and for UI components and focus indicators. `--color-divider` is decorative and has no row.
- **A brand colour that fails** its use is not used for that use. A colour under 4.5:1 on its background is never body text, link text or the background behind text, not even in a disabled control. It may serve where its ratio meets the minimum (a 3:1 border or focus ring), or not at all. Record the failure (a failing row when a token holds the colour, otherwise the note below the table), give the role a passing token, and raise a question for the brand owner.
- **Accessibility baseline.** The PRD's WCAG target is the design intent, quoted with its version and level; when the PRD names none, design to WCAG 2.2 AA and raise a non-blocking question for the ba. Design every screen to it: contrast (the table above), a logical focus order that follows the reading order, an accessible name for every control, every action reachable by keyboard, and, for 2.2, focus never hidden behind a sticky header or overlay and pointer targets at least 24 by 24 CSS px. Copy the enforcement level from `CONSTRAINTS.md` with its row ID, for example "M-1: measured, not yet enforced". Never call it enforced when `CONSTRAINTS.md` says measured, and never restate its numbers. If `CONSTRAINTS.md` has no accessibility row, say so and raise a non-blocking question for the architect. Apply `frontend-ui-engineering`'s "Accessibility (WCAG 2.1 AA)" and "Color" sections: keyboard access, visible focus, labelled controls, and colour never the only cue.
- **Breakpoints** come only from the PRD's device NFR. If the PRD rules mobile out, design no mobile layout. If it is silent, design for desktop and raise a question.
- **Components.** For each one: where it's used, its states, keyboard and focus behaviour, where its accessible name comes from, and how it maps to the stack (a template partial, a plain HTML element). A component library, CSS framework or script not in the architecture is not used. If the design seems to need one, raise a question for the architect (a new dependency is the architect's call).
- **Patterns** for empty, loading, error, permission-denied and validation states: structure and where the copy comes from. Follow `frontend-ui-engineering`'s "Meaningful Empty and Error States" section. Skip `loading` when the stack renders whole pages on the server, and say why.

### Step 6: Write a spec per screen

Copy [templates/screen.md](templates/screen.md) to `docs/ux/screens/scr-NN-<slug>.md` for each screen (NN zero-padded, slug in kebab-case).

- **States table:** each state, the BAC or edge case that needs it, and its prototype page.
- **Element table:** every heading, control, message and data region, with its role, accessible name and exact text. The accessible name is what a person using a screen reader hears and what `getByRole(role, { name })` matches. A BAC's quoted copy goes in exactly as written, including its punctuation. Never paraphrase it.
- **Example data** comes from the PRD's examples. Every example the PRD gives for the screen (names, dates, numbers) appears, in the PRD's formats. A list may be padded with extra rows that follow the PRD's own naming pattern (desk codes like the example's `L2-14`, say `L2-15`). Each padded value is listed as illustrative: in the screen spec's Example Data section and in `UX.md` §8 (or in `DIRECTIONS.md`'s Data line for a direction's sample screen). Never lorem ipsum, and never an invented office, person, organisation or other named entity. Generic UI labels are fine: a signed-in role label ("Staff member") or a validation message in the PRD's voice.

### Step 7: Build the prototype

Static HTML and CSS, opened from disk with no build step and no server. Use [templates/page.html](templates/page.html) for every page.

- **One page per screen state:** `prototype/scr-NN-<slug>--<state>.html`, the state's name exactly as in the inventory. No page for a state the inventory doesn't list, and no state without a page.
- **Every page** has the "Prototype, not functional" banner, a skip link to `<main id="main">`, the stack's landmarks (header, navigation, main), one `h1`, and links to the screen's other states. The prototype banner and state links are review aids, not part of the design, and stay out of the element table.
- **The approved shell:** every page uses the header, navigation (top or side, as the option has it) and menu from the approved option's `#shell` section.
- **The design's own elements** use the roles, accessible names and exact text of the element table, and its example data.
- **Interactions** are links and forms. A form's `action` is the next state's page with `method="get"`, so a click shows the outcome and nothing is sent anywhere.
- **Never:** `<script>`, inline event handlers, `javascript:` URLs, or any `http://` or `https://` URL, including web fonts, images and icon sets. A link is relative and resolves to a file in `docs/ux/`.
- **Styles:** `tokens.css`, then `prototype.css`. `prototype.css` and the pages use `var(--…)` names only, never a raw colour or font stack (`code`, `pre` and `kbd` take `var(--font-family-mono)`), and define no custom properties. Don't use `style=""` attributes.

### Step 8: Storyboard the flows

In `UX.md`, give each PRD flow a table with one row per step, in the PRD's order: the step, its FR, its screen and the page that shows it. `prototype/index.html` repeats this as the storyboard: each flow as an ordered list of links. It also lists "Screens no flow uses" and every screen with links to all its states.

### Step 9: Route problems back, don't fix them

**Never edit** `docs/PRD.md`, `docs/ARCHITECTURE.md`, an ADR, `CONSTRAINTS.md`, `docs/TEST-PLAN.md`, `tests/features/` or anything in `docs/ux/brand/`. Each problem becomes its own row in `UX.md`'s Open Questions (`DIRECTIONS.md`'s in direction mode):

- **Owner:** whoever can answer. A product question (a flow step with no FR, copy a BAC doesn't give, a role with unclear access) goes to the PRD's approver, "(via the BA)". A stack question (a component library, a script, a second stylesheet tool, a brand font) goes to the architect. A brand question goes to the brand contact the brand file names, or else the PRD's approver (via the BA).
- **Blocking:** only when you can't complete a screen or state for an FR or BAC the PRD does specify, because that FR, BAC or edge case is ambiguous, contradicts another, or lacks information the design needs (what the screen shows, who may act, or what happens next). A blocking question lists every SCR, FR and BAC it blocks in the **Blocks** column, as IDs only (`SCR-3, FR-5, BAC-7`), and each blocked screen or state is `Blocked (UX OQ n)`.
- **Non-blocking:** everything else. A feature, element or behaviour no FR covers (a flow step the PRD names but no FR backs, or an edge case the PRD doesn't mention) is not designed: route it to the PRD's approver (via the BA) as non-blocking. A question you can design around inside what the PRD specifies is also non-blocking: a failing brand colour given a passing token, wording for a message whose meaning the PRD states (write it in the PRD's voice and say so in the question), a missing reviewer, or a stack question when the design stays inside the stack. "The answer could change a screen" is not the test: any new requirement could.
- **Status follows:** any blocking question makes `UX.md` `Draft`; with none, Status is `Ready for review` unless another Step 1 row caps it lower. The lowest ceiling wins, as in `test-plan`.
- Ask nobody directly, except the standalone direction questions in Step 2a. Questions go in the table, where the design review sees them.

### Step 10: Run the checklist and hand off

Run every item below against the written files, not your memory. Fix what you can and route the rest. Then:

1. Set Status, never higher than Step 1 allows.
2. Fill the Approvals table from the PRD's approver roles. If none are stated, add a non-blocking question "Who reviews the UX design?" for the PRD's approver (via the BA), and leave one row reading "To be named (see Open Questions #n)".
3. Report, in this order:
   ```
   UX design: <Status>
   Worked from: PRD <status>; architecture <status>, Frontend "<row text>"; CONSTRAINTS.md <present/absent>; brand <source or "none">; direction <option x, revision n>
   Files: <every file written>
   Counts: FRs <n> (Screen <a>, Email <b>, Background <c>, Non-UI <d>); screens <n>; states <n>; components <n>; pages <n>
   U1: <result>
   …
   U16: <result>
   U17–U19: n/a — direction approved (option <x>, revision <n>)
   U20: <result>
   Blocked: <items, each with its question, or "none">
   Routed questions: <#n, owner, blocking or not — one line each>
   Prototype: docs/ux/prototype/index.html
   ```
   In a full run, U17–U19 check the options while they are built; after approval `docs/ux/direction/` is frozen and U16 checks that, so they are `n/a — direction approved (option <x>, revision <n>)`. U16 and U20 get pass or fail.
   In **direction mode** (Step 1 found no valid approval), skip steps 1 and 2 and report instead:
   ```
   UX design: Direction pending
   Worked from: PRD <status>; architecture <status>, Frontend "<row text>"; CONSTRAINTS.md <present/absent>; brand <source or "none">
   Files: <every file written>
   Options: A "<name>" revision <n> (<axes>); B …; C …
   Sample screen: <name> (<FR-n>, flow <F> step <n>)
   U1: <result>
   …
   U4: <result>
   U5–U13: n/a — direction stage
   U14: <result>
   …
   U19: <result>
   U20: n/a — direction stage
   Routed questions: <#n, owner, blocking or not — one line each>
   To approve, the human saves docs/ux/brand/DIRECTION.md with:
   <the four lines of templates/direction-approval.md, filled in except the name and date>
   Directions: docs/ux/direction/index.html
   ```
   In direction mode, U1, U3, U4 and U15 apply to `DIRECTIONS.md` and the options' token files, and U14 to `docs/ux/direction/`.

   Only these items are n/a, and only in their mode: U17–U19 in a full run (`n/a — direction approved (option <x>, revision <n>)`), and U5–U13 and U20 in direction mode (`n/a — direction stage`). They may share one line per consecutive run, such as `U17–U19: n/a — direction approved (option b, revision 1)` or `U5–U13: n/a — direction stage`, or take a line each. Every other item gets its own line, U1 to U20 in order, in one of the three forms below; it is never n/a. Never a blanket "all pass".
   ```
   U<n>: pass — <evidence>
   U<n>: pass (by reading, not mechanically checked) — <evidence>
   U<n>: fail — <what is missing>
   ```
   Use plain `pass` only when you ran a tool for that item and the evidence names it. Run the mechanical check wherever one is possible:
   - **U1:** if you have a shell, `git diff -- docs/PRD.md docs/ARCHITECTURE.md docs/adr CONSTRAINTS.md docs/TEST-PLAN.md tests/features docs/ux/brand`. Without one, report it by reading and ask the human to run that command.
   - **U3 and U14:** Grep `docs/ux/prototype/` (and `docs/ux/direction/`) for `var(--` names, raw colours (`#` hex, `rgb(`, `hsl(`) outside the tokens files, `<script`, ` on…=` handlers and `http`.
   - **U8:** count the PRD's FR rows and the classification rows.
   - **U13:** Glob the pages and compare them with the inventory's states.
   - **U4 and U18:** recompute every contrast row from the values in the tokens file it names.
   - **U16:** Glob `docs/ux/` for `UX.md`, `DESIGN-SYSTEM.md`, `screens/` and `prototype/`; read the `direction-revision` meta of the approved option's pages and compare it with `DIRECTION.md`; with a shell, `git diff -- docs/ux/direction`.
   - **U17:** Grep each `<x>-style.html` for the seven section ids, Glob the `<x>-screen.html` pages, and Grep `index.html` for links to every option's two pages.
   - **U19:** when the brand names a font or stack, Grep every `<x>-tokens.css` for `--font-family-base` and `--font-family-heading` and compare each value with it (`--font-family-mono` is exempt); Grep `direction.css` and the pages for `font-family` and confirm every one is a `var(--font-family-…)`.
   - **U20:** compare `prototype/tokens.css` with the approved `<x>-tokens.css`, token by token.
4. **Stop.**

## The UX checklist

Report results by ID.

**Sources and status**
- [ ] **U1** Statuses read and recorded in `UX.md`'s header (`DIRECTIONS.md`'s in direction mode); Status within Step 1's ceiling and never `Approved`. The PRD, architecture, ADRs, `CONSTRAINTS.md`, test plan, feature files and `docs/ux/brand/` are unchanged.
- [ ] **U2** The stack target is named from the Frontend row and its ADR. No component library, CSS framework, script, web font or other dependency outside the architecture; any need for one is a question for the architect.

**Design system**
- [ ] **U3** Design values only in `tokens.css`. Every `var(--x)` used is defined there; no raw colour and no custom property definition outside it.
- [ ] **U4** `DESIGN-SYSTEM.md` has a contrast table whose rows each name two tokens and whose ratios match `tokens.css`: at least 4.5:1 for text, 3:1 for large text and UI components, with a row for every pair the CSS sets except disabled controls. A brand colour that fails is not used for text, its failure is recorded (a row, or the note below the table), and a question is raised.
- [ ] **U5** Accessibility baseline: the PRD's WCAG target as the intent (WCAG 2.2 AA with a question to the ba when the PRD names none), focus order, names and keyboard access designed to it, the enforcement level copied from `CONSTRAINTS.md` with its row ID, and colour never the only cue.
- [ ] **U6** Each component has its states, keyboard and focus behaviour, accessible-name source and stack mapping. Patterns cover empty, loading (or why not), error, permission-denied and validation.
- [ ] **U7** Breakpoints come only from the PRD's device NFR.

**Screens**
- [ ] **U8** Every FR is classified `Screen` (with its `SCR-n`), `Email`, `Background` or `Non-UI`, with a reason.
- [ ] **U9** Every screen traces to an FR. No element exists without an FR or BAC behind it; a gap is an open question.
- [ ] **U10** The storyboard covers every flow step in order, including the undesigned ones, and `index.html` links it. Screens no flow uses are listed and reachable.
- [ ] **U11** Each screen spec has the states its BACs and edge cases need, per-role visibility, and an element table (role, accessible name, exact text).

**Prototype**
- [ ] **U12** Every BAC's quoted copy appears verbatim on its screen's pages. Data follows Step 6's example-data rule: every PRD example appears, padded rows follow the PRD's naming pattern and are listed as illustrative, no lorem ipsum and no invented named entity.
- [ ] **U13** One page per screen state, named `scr-NN-<slug>--<state>.html`; the banner on every page.
- [ ] **U14** Every relative link resolves. No `<script>`, no event handler, no `http(s)://`.

**Readiness**
- [ ] **U15** Every open question has an owner and a blocking flag set by Step 9's rule: blocking only when a screen or state for a specified FR or BAC can't be completed, with its SCR, FR and BAC IDs in Blocks; a feature with no FR is non-blocking and not designed. Status is `Draft` if any question is blocking, otherwise as Step 1 allows. Nothing is asked of the human outside the table, except the standalone direction questions. The brand source is cited, or the seeds are used with a question.

**Direction**
- [ ] **U16** Gate: no `UX.md`, `DESIGN-SYSTEM.md`, `screens/` or `prototype/` written without a valid approval (in update mode, the existing ones unchanged); `docs/ux/direction/` unchanged after approval; the approved revision matches the option pages' revision.
- [ ] **U17** Each option is complete: `<x>-style.html` has all seven section ids, `<x>-screen.html` exists, `index.html` links both pages of every option, and every page has the banner and the option's revision.
- [ ] **U18** Option tokens: each `<x>-tokens.css` is scoped under `.dir-<x>` and is the only place a value appears in `docs/ux/direction/`; every `var(--x)` used is defined in every option; each option's contrast table is recomputed from its tokens, has a row for every pair `direction.css` and the pages set (disabled controls exempt), and every text pair passes.
- [ ] **U19** Options: two or three, every pair differing on at least two named axes, none of them one the brand fixes; every option inside the brand (a failing brand colour is never text in any option; a brand font or stack is every option's heading and body font); the same PRD screen with the PRD's data in every option.
- [ ] **U20** Carried over: `prototype/tokens.css` values equal the approved option's; `DESIGN-SYSTEM.md` §0 cites `DIRECTION.md`, the option and the revision; every page uses the approved shell.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The flow says they filter by floor, so I'll add a floor filter." | A flow step with no FR is a requirement nobody agreed. Leave it out, show it as not designed, and ask the PRD's approver. |
| "The approver's answer about the floor filter could change the screen, so the question is blocking." | Any new requirement could change a screen. Blocking means a specified FR or BAC can't be designed. A feature with no FR is non-blocking, and the screens the PRD does specify are complete without it. |
| "Two questions are blocking, but everything else is done, so it's Ready for review." | A blocking question means a specified screen or state is unfinished. Status is `Draft` until it is answered. |
| "The confirmation email needs a screen so the prototype is complete." | An Email FR has no screen. Record what the user receives, and don't add a page nobody will build. |
| "The brand says Sky for links, so links are Sky." | At 3.6:1 on white, Sky text fails 4.5:1. Use a passing link colour, record the failing row, and ask the brand owner. |
| "I'll tidy the BAC's wording on the page; it reads better." | The BAC's copy is what the business approved and what tests will look for. Copy it exactly, or raise a question. |
| "A modal would be nicer than a confirmation page." | The architecture chose server-rendered pages. A script-driven dialog is a stack decision, which belongs to the architect. |
| "WCAG AA is the target, so I'll write that accessibility is enforced." | `CONSTRAINTS.md` decides enforcement. Copy its level and row ID; the design intent is a separate line. |
| "A hex value in prototype.css just this once is harmless." | Then `tokens.css` is no longer the source of truth, and the code reviewer can't tell a token from a stray. |
| "I'll pull the brand font from a font CDN." | The prototype opens from disk with no external URLs. Use a system stack, or the brand's own files in `docs/ux/brand/fonts/` with a question for the architect. |
| "The ratios look about right." | Reviewers trust the table. Recompute each row from the tokens file. |
| "I'll add a mobile layout to be safe." | The PRD rules mobile out. A breakpoint nobody asked for is design and test work nobody planned. |
| "The neutral defaults are fine; I'll go straight to the screens." | Without an approval no screen is designed. Unreviewed defaults are how a whole prototype ships grey and has to be restyled page by page. |
| "The prompt asks for the full design, so I'll skip the direction stage." | The approval gates the screens, whatever the prompt asks. Build the options, report `Direction pending`, and stop. |
| "Two palettes of the same layout are two options." | Options must differ on at least two axes, or the human has nothing real to choose between. |
| "Type is an axis, so I varied it: serif headings in B, a humanist body in C." | Not when the brand names a font. Whatever the brand fixes is the same in every option; vary density, navigation, shape, accent usage or shell layout instead, still on at least two. |
| "Option C can be bolder if it uses Sky for buttons." | Every option stays inside the brand. A failing brand colour is never text in any option. |
| "They said 'B, but warmer', so B is approved." | There is no approve-with-changes. Revise B, raise its revision, and let them approve that revision. |
| "They approved in chat; I'll save DIRECTION.md for them." | The approval is the human's record in a folder the agent never writes. Print the text for them to save. |
| "Nobody answered, but one quick question about the brand won't hurt." | Ask only in a standalone run. Otherwise put the gap in Open Questions and stop. |
| "One token in tokens.css needs nudging after approval." | Approved values are copied unchanged. A change goes back through a revision the human approves. |

## Red Flags

- Any file under `docs/ux/` written while the PRD is `Draft` or the Frontend row is blank, a placeholder or `None (no user interface)`
- `UX.md`, `DESIGN-SYSTEM.md`, a screen spec or a prototype page written without a valid approval; any write to `docs/ux/direction/` after one
- A file in `docs/ux/direction/` in a subfolder, or not `.md`, `.html`, `.css` or `.svg`
- `DIRECTION.md` or anything else in `docs/ux/brand/` written by the agent; a malformed or duplicated approval line read as an approval
- Writing `DIRECTION.md` yourself, or running the approval shell block for the human, even after they said "Approve <x>" in chat; a block with an unquoted heredoc, or a revision other than the option's current one
- One option, or four; options differing on a single axis; options showing different screens, or data that breaks Step 6's example-data rule
- An option whose heading or body font differs from the font or stack the brand names (a seed humanist or serif stack used while the brand says "system sans-serif"); type or palette counted as an axis when the brand fixes it
- Option tokens under `:root`, or a value in `direction.css` or a page; a `var(--x)` one option doesn't define
- A revised option whose revision wasn't raised and logged, or whose pages disagree on the revision
- A question asked of the human in a run that isn't standalone
- `prototype/tokens.css` values that differ from the approved option's; pages without the approved shell
- A write to `docs/PRD.md`, `docs/ARCHITECTURE.md`, an ADR, `CONSTRAINTS.md`, the test plan or a feature file
- `Ready for review` while the PRD isn't `Approved`, the architecture isn't at design review, or `UX.md` has a blocking question; `Approved` set by the agent
- A question marked blocking for a feature no FR covers (such as a floor filter), or a blocking question whose Blocks names no SCR, FR or BAC
- `Draft` with no blocking question and no other Step 1 row capping it
- A screen for an Email-only FR, or a control for a flow step no FR backs
- An FR missing from the classification table, or a class with no reason
- A hex, `rgb()` or named colour outside the tokens files; a `var(--x)` with no definition
- A contrast ratio copied from the brand file or estimated, not computed from the tokens; a failing brand colour used for text
- A contrast row that doesn't name two tokens (a rejected brand pairing belongs in the note below the table); a colour/background pair set in the CSS, other than a disabled control's, with no row
- "Enforced" accessibility when `CONSTRAINTS.md` says measured, or no row ID cited
- A BAC's quoted copy paraphrased or truncated on its page; lorem ipsum, an invented office, person or organisation, or a padded row that breaks the PRD's naming pattern or isn't listed as illustrative
- A screen state with no page, a page for an unlisted state, or a page without the banner
- `<script>`, an `onclick`, a `javascript:` link, or any `http(s)://` URL in the prototype or the directions
- A component library, CSS framework or web font the architecture doesn't name
- A checklist line reported as plain `pass` with no tool run behind it, or U1 by reading without asking the human for `git diff`
- The checklist printed after a refusal or a BLOCKED result

## Verification

Before handing off, confirm:

- [ ] Step 1's gate was applied, including the direction approval, and the statuses are in `UX.md`'s header (`DIRECTIONS.md`'s in direction mode)
- [ ] Every file follows its template and sits under `docs/ux/`; in direction mode, only under `docs/ux/direction/`
- [ ] The source files and `docs/ux/brand/` are unchanged (`git diff`, or the human asked to run it)
- [ ] Direction mode: two or three complete options, each with seven style sections, a sample screen with PRD data and a revision; a contrast table per option; the `DIRECTION.md` text given, not written
- [ ] Full run: `prototype/tokens.css` matches the approved option's tokens, §0 cites the approval, and every page has the approved shell
- [ ] The FR classification has one row per FR, and every `Screen` row names an inventory screen
- [ ] Each inventory state has exactly one page, each page has the banner, and every link resolves
- [ ] Grep finds no `<script`, `http`, or raw colour outside the tokens files in `docs/ux/prototype/` or `docs/ux/direction/`
- [ ] Every contrast row was recomputed from its tokens file, and no failing pair carries text
- [ ] Every BAC's quoted copy is on its screen's page, character for character
- [ ] U1–U20 reported in order, one line per item that passes or fails, in the three forms; n/a only for U17–U19 in a full run (`n/a — direction approved (option <x>, revision <n>)`) and U5–U13 and U20 in direction mode (`n/a — direction stage`), one line each or combined (`U17–U19`, `U5–U13`)
- [ ] Status no higher than Step 1 allows, and nothing marked `Approved`

## See Also

- `write-prd`: the FRs, BACs and flows this skill designs, and where product questions go back
- `solution-architecture`: the Frontend row and stack, and where stack questions go back
- `frontend-ui-engineering`: building the real components to these specs, including its accessibility, colour, "Avoid the AI Aesthetic" and empty-state sections
- `test-plan`: the scenarios that will find elements by the element tables' roles and names
- `constraint-driven-development`: the accessibility row whose enforcement level the design system copies
