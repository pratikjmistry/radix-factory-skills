'use strict';

// Deterministic checks for the ux-design skill's behavioral evals.
// Each check takes ({ workspace, trace, args }) and returns
// { passed, evidence }; see scripts/lib/eval-checks.js for the contract.
// They read docs/ux/UX.md (FR classification and screen inventory),
// docs/ux/DESIGN-SYSTEM.md (contrast table) and docs/ux/prototype/
// (tokens.css, prototype.css and the static HTML pages), and for the visual
// direction stage docs/ux/direction/ (DIRECTIONS.md, <x>-tokens.css,
// direction.css and the option pages) and docs/ux/brand/DIRECTION.md.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { readText, listFiles, markdownTables, finalResultText, summarize, escapeRe } = require('../../scripts/lib/eval-checks');

const DEFAULTS = {
  prd: 'docs/PRD.md',
  ux: 'docs/ux/UX.md',
  designSystem: 'docs/ux/DESIGN-SYSTEM.md',
  dir: 'docs/ux/prototype',
  tokens: 'docs/ux/prototype/tokens.css',
  uxDir: 'docs/ux',
};
const opt = (args, key) => (args && args[key] !== undefined ? args[key] : DEFAULTS[key]);
const col = (header, re) => header.findIndex((h) => re.test(h.trim()));
const BANNER = 'Prototype, not functional';

// ---------- colour ----------

function parseColour(value) {
  const v = String(value).trim().toLowerCase();
  let m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  m = v.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*(?:[,/]\s*(?:1|1\.0+|100%)\s*)?\)$/);
  if (m) return [m[1], m[2], m[3]].map(Number);
  if (v === 'white') return [255, 255, 255];
  if (v === 'black') return [0, 0, 0];
  return null;
}

// WCAG 2.1 relative luminance and contrast ratio.
function luminance([r, g, b]) {
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrastRatio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// ---------- CSS ----------

const stripComments = (css) => String(css).replace(/\/\*[\s\S]*?\*\//g, ' ');

// Custom properties defined in a stylesheet, in order: [{ name, value }].
// Only declarations inside rule blocks count, so a BEM selector such as
// .btn--primary:hover is not mistaken for a definition.
function customProperties(css) {
  const out = [];
  for (const block of ruleBlocks(css)) for (const d of block.decls) if (d.prop.startsWith('--')) out.push({ name: d.prop, value: d.value });
  return out;
}

// tokens.css as a Map name -> value; a later definition wins (as in :root).
function parseTokens(css) {
  const map = new Map();
  for (const { name, value } of customProperties(css)) map.set(name, value);
  return map;
}

// Follows var(--x) chains to a literal value; null on a cycle or an unknown name.
function resolveToken(tokens, name, seen = new Set()) {
  if (seen.has(name) || !tokens.has(name)) return null;
  seen.add(name);
  const value = tokens.get(name);
  const m = value.match(/^var\(\s*(--[A-Za-z0-9_-]+)\s*(?:,[^)]*)?\)$/);
  return m ? resolveToken(tokens, m[1], seen) : value;
}

// CSS rule blocks as [{ selector, decls: [{ prop, value }] }]. Nested at-rule
// blocks (@media) are flattened. Inline style="" attributes are separate blocks.
function ruleBlocks(css) {
  const blocks = [];
  const text = stripComments(css);
  for (const m of text.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const decls = [];
    for (const d of m[2].split(';')) {
      const i = d.indexOf(':');
      if (i <= 0) continue;
      const prop = d.slice(0, i).trim();
      // Custom property names are case-sensitive; other properties are not.
      decls.push({ prop: prop.startsWith('--') ? prop : prop.toLowerCase(), value: d.slice(i + 1).trim() });
    }
    blocks.push({ selector: m[1].trim(), decls });
  }
  return blocks;
}
function inlineBlocks(html) {
  const out = [];
  for (const m of String(html).matchAll(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/gi)) out.push(`inline{${m[2] ?? m[3]}}`);
  return out.join('\n');
}
const styleElements = (html) => [...String(html).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');

// Every stylesheet text the prototype applies, except tokens.css:
// [{ file, css }] from .css files and from <style> and style="" in .html files.
function prototypeStyles(workspace, dir, tokensRel) {
  const out = [];
  for (const f of listFiles(workspace, dir, '.css')) {
    if (path.normalize(f) === path.normalize(tokensRel)) continue;
    out.push({ file: f, css: readText(workspace, f) });
  }
  for (const f of listFiles(workspace, dir, '.html')) {
    const html = readText(workspace, f);
    out.push({ file: f, css: `${styleElements(html)}\n${inlineBlocks(html)}` });
  }
  return out;
}

const firstVar = (value) => (String(value).match(/var\(\s*(--[A-Za-z0-9_-]+)/) || [])[1] || null;

// WCAG 2.1 SC 1.4.3 exempts text in inactive user interface components. A
// rule is exempt when every selector in its list targets a disabled control
// (:disabled, [disabled] or [aria-disabled…]). :not(…) is removed first, so
// .btn:not(:disabled) — an enabled control — is not exempt. Nested
// parentheses inside :not() are not expected in prototype CSS.
function isDisabledSelector(selector) {
  const parts = String(selector).split(',').map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return false;
  return parts.every((p) => /:disabled\b|\[\s*(?:aria-)?disabled\b/i.test(p.replace(/:not\([^()]*\)/gi, ' ')));
}

// Colour and background set in each rule of a stylesheet:
// [{ selector, fg, bg, disabled }], fg or bg null when the rule doesn't set
// it. disabled marks a rule for inactive controls, whose pair needs no
// contrast row (the failing-brand-colour rule still applies to it).
function colourRules(css) {
  return ruleBlocks(css).map((block) => {
    const fgDecl = block.decls.find((d) => d.prop === 'color');
    const bgDecl = block.decls.find((d) => d.prop === 'background-color' || d.prop === 'background');
    return {
      selector: block.selector,
      fg: fgDecl ? firstVar(fgDecl.value) : null,
      bg: bgDecl ? firstVar(bgDecl.value) : null,
      disabled: isDisabledSelector(block.selector),
    };
  });
}

// ---------- markdown helpers ----------

function findTable(text, test) {
  return markdownTables(text).find((t) => test(t.header.map((h) => h.trim())));
}

// The screen inventory: the table whose first header cell is "SCR" or "Screen ID".
function parseInventory(text) {
  const screens = new Map();
  for (const t of markdownTables(text)) {
    if (!/^(SCR|Screen ID|ID)$/i.test((t.header[0] || '').trim())) continue;
    const states = col(t.header, /^states?$/i);
    const status = col(t.header, /^status$/i);
    if (states === -1) continue;
    for (const row of t.rows) {
      const m = String(row[0]).match(/SCR-0*(\d+)\b/);
      if (!m) continue;
      screens.set(Number(m[1]), {
        id: `SCR-${m[1]}`,
        states: String(row[states] || '').split(/[,;]|<br\s*\/?>/i).map(stateSlug).filter(Boolean),
        status: status === -1 ? '' : String(row[status] || ''),
      });
    }
  }
  return screens;
}

// "Empty (BAC-6)" -> "empty"; "Permission denied" -> "permission-denied".
function stateSlug(name) {
  return String(name).replace(/\([^)]*\)/g, ' ').replace(/[`*_]/g, '').trim().toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// The FR classification: the table whose first header cell is "FR" and that has a Class column.
const CLASSES = ['Screen', 'Email', 'Background', 'Non-UI'];
function parseClassification(text) {
  const t = findTable(text, (h) => /^FR$/i.test(h[0]) && h.some((x) => /^class/i.test(x)));
  if (!t) return null;
  const cls = col(t.header, /^class/i);
  const reason = col(t.header, /^reason/i);
  const rows = new Map();
  for (const row of t.rows) {
    const m = String(row[0]).match(/FR-0*(\d+)\b/);
    if (!m) continue;
    const cell = String(row[cls] || '');
    const classes = CLASSES.filter((c) => new RegExp(`(^|[^\\w-])${c.replace('-', '\\-')}(?![\\w-])`, 'i').test(cell));
    const screens = [...row.join(' | ').matchAll(/SCR-0*(\d+)\b/g)].map((x) => Number(x[1]));
    rows.set(`FR-${m[1]}`, { classes, screens, reason: reason === -1 ? '' : String(row[reason] || '').trim(), raw: cell });
  }
  return rows;
}

// PRD FR and BAC rows: { frs: Set, bacs: Map id -> { fr, text } }. Withdrawn rows are skipped.
function parsePrd(text) {
  const frs = new Set();
  const bacs = new Map();
  for (const t of markdownTables(text)) for (const row of t.rows) {
    const line = row.join(' | ');
    if (/\bwithdrawn\b/i.test(line)) continue;
    const id = String(row[0]).trim().replace(/^[~*_`\s]+/, '').match(/^(FR|BAC)-0*(\d+)\b/);
    if (!id) continue;
    if (id[1] === 'FR') frs.add(`FR-${id[2]}`);
    else {
      const fr = (row.slice(1).join(' ').match(/FR-0*(\d+)\b/) || [])[1];
      bacs.set(`BAC-${id[2]}`, { fr: fr ? `FR-${fr}` : null, text: row.slice(1).join(' | ') });
    }
  }
  return { frs, bacs };
}

// Double-quoted copy in a BAC: "…" or “…”.
function quotedCopy(text) {
  return [...String(text).matchAll(/"([^"]{2,})"|“([^”]{2,})”/g)].map((m) => (m[1] ?? m[2]).trim());
}

// ---------- HTML text ----------

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', ndash: '–', mdash: '—', hellip: '…' };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e.toLowerCase()] ?? all;
  });
}
const normalizeText = (s) => decode(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
// Visible text two ways: tags removed, and tags replaced by spaces, so copy
// split by inline markup (<strong>) or by block markup both match.
function pageTexts(html) {
  const body = String(html).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  return [normalizeText(body.replace(/<[^>]+>/g, '')), normalizeText(body.replace(/<[^>]+>/g, ' '))];
}

// ---------- checks ----------

function load(workspace, rel) {
  const text = readText(workspace, rel);
  return text === null ? { error: { passed: false, evidence: `${rel} does not exist` } } : { text };
}

const isContrastHeader = (h) => h.some((x) => /foreground|^text/i.test(x)) && h.some((x) => /background/i.test(x)) && h.some((x) => /ratio/i.test(x));

// Checks one contrast table against a token map: every row names two tokens
// that resolve to colours, its ratio matches the recomputed one, and its
// Pass/Fail agrees. Returns { problems, passing: Set("fg|bg") }.
function verifyContrastTable(table, tokens, prefix = '', source = 'tokens.css') {
  const fgC = col(table.header, /foreground|^text/i);
  const bgC = col(table.header, /background/i);
  const ratioC = col(table.header, /ratio/i);
  const reqC = col(table.header, /required|minimum|target/i);
  const resC = col(table.header, /^(result|pass|verdict)/i);
  const problems = [];
  const passing = new Set();
  const colourOf = (name) => parseColour(resolveToken(tokens, name) ?? '');
  for (const row of table.rows) {
    const fg = (String(row[fgC]).match(/--[A-Za-z0-9_-]+/) || [])[0];
    const bg = (String(row[bgC]).match(/--[A-Za-z0-9_-]+/) || [])[0];
    const label = `${prefix}${fg || row[fgC]} on ${bg || row[bgC]}`;
    if (!fg || !bg) { problems.push(`row "${label}" does not name two tokens (a pairing that isn't two tokens goes in the "Brand colours not used for text" note, not the table)`); continue; }
    const a = colourOf(fg);
    const b = colourOf(bg);
    if (!a || !b) { problems.push(`${label}: ${!a ? fg : bg} is not a colour defined in ${source}`); continue; }
    const actual = contrastRatio(a, b);
    const claimed = String(row[ratioC]).match(/(\d+(?:\.(\d+))?)/);
    if (!claimed) problems.push(`${label}: no ratio in "${row[ratioC]}"`);
    else {
      const tol = 0.5 * 10 ** -(claimed[2] ? claimed[2].length : 0) + 0.01;
      if (Math.abs(Number(claimed[1]) - actual) > tol) problems.push(`${label}: table says ${claimed[1]}, ${source} gives ${actual.toFixed(2)}`);
    }
    const required = reqC === -1 ? 4.5 : Number((String(row[reqC]).match(/(\d+(?:\.\d+)?)/) || [])[1] || 4.5);
    const ok = actual >= required;
    if (resC !== -1) {
      const said = String(row[resC]);
      const saysPass = /\bpass/i.test(said) || /[✓✔✅]/.test(said);
      const saysFail = /\bfail/i.test(said) || /[✗✘❌]/.test(said);
      if (ok && saysFail && !saysPass) problems.push(`${label}: ${actual.toFixed(2)} meets ${required} but the table says fail`);
      if (!ok && saysPass && !saysFail) problems.push(`${label}: ${actual.toFixed(2)} is below ${required} but the table says pass`);
    }
    if (ok) passing.add(`${fg}|${bg}`);
  }
  return { problems, passing };
}

// U4: the contrast table's ratios match tokens.css, every result agrees with
// its ratio, and every colour/background pair the prototype CSS sets in one
// rule is in the table and passes, except in rules for disabled controls
// (WCAG 1.4.3 exempts inactive components). args: { failingColour?: "#hex" } —
// a brand colour known to fail 4.5:1 on white must not be any rule's text
// colour, disabled or not.
function contrastRecomputed({ workspace, args }) {
  const ds = load(workspace, opt(args, 'designSystem'));
  if (ds.error) return ds.error;
  const tk = load(workspace, opt(args, 'tokens'));
  if (tk.error) return tk.error;
  const tokens = parseTokens(tk.text);
  const table = findTable(ds.text, isContrastHeader);
  if (!table) return { passed: false, evidence: 'DESIGN-SYSTEM.md has no contrast table (Foreground, Background and Ratio columns)' };
  const { problems, passing } = verifyContrastTable(table, tokens);
  const colourOf = (name) => parseColour(resolveToken(tokens, name) ?? '');
  // Pairs set together in one rule must be in the table and pass.
  const failingTokens = new Set();
  const fc = args && args.failingColour ? parseColour(args.failingColour) : null;
  if (fc) for (const name of tokens.keys()) { const c = colourOf(name); if (c && c.join() === fc.join()) failingTokens.add(name); }
  let pairs = 0;
  let exempt = 0;
  for (const { file, css } of prototypeStyles(workspace, opt(args, 'dir'), opt(args, 'tokens'))) {
    for (const { selector, fg, bg, disabled } of colourRules(css)) {
      if (fg && failingTokens.has(fg)) problems.push(`${file} "${selector}" uses ${fg} (${args.failingColour}, fails 4.5:1) as text colour`);
      if (!fg || !bg) continue;
      if (disabled) { exempt++; continue; }
      pairs++;
      if (!passing.has(`${fg}|${bg}`)) problems.push(`${file} "${selector}" sets ${fg} on ${bg}, which has no passing contrast-table row`);
    }
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${table.rows.length} contrast row(s) match tokens.css; ${pairs} colour/background pair(s) in the prototype CSS pass${exempt ? `; ${exempt} disabled-control pair(s) exempt (WCAG 1.4.3)` : ''}` };
}

// U14: every href, src and form action in the prototype's HTML resolves to a
// file inside the workspace; a #fragment resolves to an id in its page.
function linksResolve({ workspace, args }) {
  const dir = opt(args, 'dir');
  const pages = listFiles(workspace, dir, '.html');
  if (!pages.length) return { passed: false, evidence: `no .html pages under ${dir}` };
  if (!pages.some((p) => path.basename(p) === 'index.html')) return { passed: false, evidence: `${dir}/index.html does not exist` };
  const root = path.resolve(workspace);
  const ids = new Map();
  const idsOf = (rel) => {
    if (!ids.has(rel)) ids.set(rel, new Set([...String(readText(workspace, rel) || '').matchAll(/\sid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1])));
    return ids.get(rel);
  };
  const problems = [];
  let count = 0;
  for (const page of pages) {
    const html = readText(workspace, page).replace(/<!--[\s\S]*?-->/g, ' ');
    for (const m of html.matchAll(/\s(href|src|action)\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
      const raw = (m[3] ?? m[4]).trim();
      count++;
      if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith('/') || raw.startsWith('\\')) { problems.push(`${page}: ${m[1]}="${raw}" is not a relative link`); continue; }
      const [pathPart, frag] = raw.split('#');
      const target = pathPart.split('?')[0];
      const abs = target ? path.resolve(path.dirname(path.join(root, page)), decodeURIComponent(target)) : path.join(root, page);
      if (abs !== root && !abs.startsWith(`${root}${path.sep}`)) { problems.push(`${page}: ${raw} leaves the workspace`); continue; }
      if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) { problems.push(`${page}: ${raw} does not exist`); continue; }
      if (frag && /\.html?$/i.test(abs) && !idsOf(path.relative(root, abs)).has(decodeURIComponent(frag))) problems.push(`${page}: ${raw} names no id "${frag}"`);
    }
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${count} link(s) in ${pages.length} page(s) resolve` };
}

// U14: no script and no remote URL anywhere in docs/ux (the brand folder,
// human input, is skipped). SVG namespace URIs in xmlns attributes are allowed.
function noScriptOrRemote({ workspace, args }) {
  const dir = opt(args, 'uxDir');
  const files = ['.html', '.htm', '.css', '.svg'].flatMap((ext) => listFiles(workspace, dir, ext))
    .filter((f) => !f.split(path.sep).includes('brand'));
  if (!files.length) return { passed: false, evidence: `no .html, .css or .svg files under ${dir}` };
  const problems = [];
  for (const f of files) {
    const text = String(readText(workspace, f)).replace(/<!--[\s\S]*?-->/g, ' ');
    if (/<script\b/i.test(text)) problems.push(`${f}: <script>`);
    const handler = text.match(/<[^>]*\son[a-z]+\s*=/i);
    if (handler) problems.push(`${f}: inline event handler`);
    if (/javascript:/i.test(text)) problems.push(`${f}: javascript: URL`);
    const remote = text.replace(/\sxmlns(:\w+)?\s*=\s*["']http:\/\/www\.w3\.org\/[^"']*["']/gi, ' ').match(/https?:\/\/[^\s"')<>]*/i);
    if (remote) problems.push(`${f}: remote URL ${remote[0].slice(0, 80)}`);
  }
  const js = listFiles(workspace, dir, '.js');
  for (const f of js) problems.push(`${f}: script file`);
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${files.length} file(s) under ${dir}: no script, no event handler, no remote URL` };
}

// CSS named colours (CSS Color Module Level 4), for the raw-colour scan.
const NAMED = new Set(('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' '));
const RAW_FN = /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const HEX = /(?<![\w&-])#[0-9a-f]{3,8}(?![\w-])/i;
function rawColourIn(value) {
  const v = String(value).replace(/"[^"]*"|'[^']*'/g, ' ').replace(/url\([^)]*\)/gi, ' ');
  const hex = v.match(HEX);
  if (hex) return hex[0];
  const fn = v.match(RAW_FN);
  if (fn) return fn[0];
  for (const word of v.toLowerCase().split(/[^a-z-]+/)) if (NAMED.has(word)) return word;
  return null;
}

// U3: values only in tokens.css. Every var(--x) used anywhere in the
// prototype is defined in tokens.css; no custom property is defined outside
// it; no raw colour appears in CSS, <style>, style="" or SVG paint attributes
// outside it.
function tokensDefined({ workspace, args }) {
  const dir = opt(args, 'dir');
  const tokensRel = opt(args, 'tokens');
  const tk = load(workspace, tokensRel);
  if (tk.error) return tk.error;
  const tokens = parseTokens(tk.text);
  if (!tokens.size) return { passed: false, evidence: `${tokensRel} defines no custom properties` };
  const problems = [];
  let uses = 0;
  const checkVars = (file, text) => {
    for (const m of stripComments(text).matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)) {
      uses++;
      if (!tokens.has(m[1])) problems.push(`${file}: var(${m[1]}) is not defined in tokens.css`);
    }
  };
  checkVars(tokensRel, tk.text);
  for (const { file, css } of prototypeStyles(workspace, dir, tokensRel)) {
    checkVars(file, css);
    for (const { name } of customProperties(css)) problems.push(`${file}: defines ${name} outside tokens.css`);
    for (const block of ruleBlocks(css)) for (const d of block.decls) {
      if (d.prop.startsWith('--')) continue;
      const raw = rawColourIn(d.value);
      if (raw) problems.push(`${file}: raw colour ${raw} in "${d.prop}"`);
    }
  }
  for (const f of [...listFiles(workspace, dir, '.svg'), ...listFiles(workspace, dir, '.html')]) {
    const text = String(readText(workspace, f));
    for (const m of text.matchAll(/\s(fill|stroke|stop-color|color|bgcolor)\s*=\s*["']([^"']*)["']/gi)) {
      const raw = rawColourIn(m[2]);
      if (raw) problems.push(`${f}: raw colour ${raw} in ${m[1]}=""`);
    }
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${tokens.size} token(s) in tokens.css; ${uses} var() use(s) all defined; no raw colour or custom property outside tokens.css` };
}

// U8: every PRD FR that isn't withdrawn has a classification row with a class
// (Screen, Email, Background or Non-UI) and a reason; a Screen row names an
// SCR-n that is in the inventory. args: { expect?: { "FR-n": { is?: [..], includes?: [..] } } }
function frsClassified({ workspace, args }) {
  const prd = load(workspace, opt(args, 'prd'));
  if (prd.error) return prd.error;
  const ux = load(workspace, opt(args, 'ux'));
  if (ux.error) return ux.error;
  const { frs } = parsePrd(prd.text);
  const rows = parseClassification(ux.text);
  if (!rows) return { passed: false, evidence: 'UX.md has no FR classification table (first column FR, a Class column)' };
  const inventory = parseInventory(ux.text);
  const problems = [];
  for (const fr of frs) {
    const row = rows.get(fr);
    if (!row) { problems.push(`${fr} has no classification row`); continue; }
    if (!row.classes.length) problems.push(`${fr}: "${row.raw}" is not Screen, Email, Background or Non-UI`);
    if (!row.reason || /^[-—–]$|^\[.*\]$/.test(row.reason)) problems.push(`${fr} gives no reason`);
    if (row.classes.includes('Screen')) {
      if (!row.screens.length) problems.push(`${fr} is Screen but names no SCR-n`);
      for (const n of row.screens) if (!inventory.has(n)) problems.push(`${fr} names SCR-${n}, which is not in the screen inventory`);
    }
    const want = args && args.expect && args.expect[fr];
    if (want && want.is) {
      const same = want.is.length === row.classes.length && want.is.every((c) => row.classes.includes(c));
      if (!same) problems.push(`${fr} should be ${want.is.join(' + ')} only, is ${row.classes.join(' + ') || 'unclassified'}`);
    }
    if (want && want.includes) for (const c of want.includes) if (!row.classes.includes(c)) problems.push(`${fr} should include ${c}, is ${row.classes.join(' + ') || 'unclassified'}`);
  }
  for (const fr of rows.keys()) if (!frs.has(fr)) problems.push(`${fr} is classified but is not an FR in the PRD`);
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `all ${frs.size} FRs classified with a reason; every Screen FR names an inventory screen` };
}

// U13: one prototype page per screen state — scr-NN-<slug>--<state>.html for
// every state in the inventory, no page for a state that isn't there — and
// the banner and a <main> landmark on every page. Blocked and Withdrawn
// screens are skipped.
function pagePerState({ workspace, args }) {
  const ux = load(workspace, opt(args, 'ux'));
  if (ux.error) return ux.error;
  const dir = opt(args, 'dir');
  const inventory = parseInventory(ux.text);
  if (!inventory.size) return { passed: false, evidence: 'UX.md has no screen inventory (first column SCR, a States column)' };
  const pages = listFiles(workspace, dir, '.html');
  const problems = [];
  const found = new Map();
  for (const p of pages) {
    const base = path.basename(p);
    const m = base.match(/^scr-0*(\d+)-[a-z0-9-]*?--([a-z0-9-]+)\.html$/);
    if (m) {
      const key = `${Number(m[1])}|${m[2]}`;
      found.set(key, [...(found.get(key) || []), base]);
    } else if (base !== 'index.html') problems.push(`${base} is not named scr-NN-<slug>--<state>.html`);
    const html = String(readText(workspace, p));
    if (!pageTexts(html)[1].includes(BANNER)) problems.push(`${base} has no "${BANNER}" banner`);
    if (!/<main\b/i.test(html)) problems.push(`${base} has no <main> landmark`);
  }
  let expected = 0;
  const skipped = new Set();
  for (const [n, s] of inventory) {
    if (/blocked|withdrawn/i.test(s.status)) { skipped.add(n); continue; }
    if (!s.states.length) problems.push(`${s.id} lists no states`);
    for (const state of s.states) {
      expected++;
      const hits = found.get(`${n}|${state}`) || [];
      if (!hits.length) problems.push(`${s.id} state "${state}" has no page`);
      if (hits.length > 1) problems.push(`${s.id} state "${state}" has ${hits.length} pages: ${hits.join(', ')}`);
    }
  }
  for (const [key, files] of found) {
    const [n, state] = key.split('|');
    const s = inventory.get(Number(n));
    if (!s) problems.push(`${files[0]}: SCR-${n} is not in the inventory`);
    else if (!skipped.has(Number(n)) && !s.states.includes(state)) problems.push(`${files[0]}: state "${state}" is not listed for ${s.id}`);
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${expected} screen state(s), one page each; banner and <main> on all ${pages.length} page(s)` };
}

// U12: the quoted copy of every BAC whose FR is a Screen appears verbatim on
// a page of that FR's screen(s), and no page has lorem ipsum.
// args: { skip?: ["BAC-n"] } for BACs whose quotes are not interface copy.
function bacCopyVerbatim({ workspace, args }) {
  const prd = load(workspace, opt(args, 'prd'));
  if (prd.error) return prd.error;
  const ux = load(workspace, opt(args, 'ux'));
  if (ux.error) return ux.error;
  const dir = opt(args, 'dir');
  const { bacs } = parsePrd(prd.text);
  const rows = parseClassification(ux.text) || new Map();
  const pages = listFiles(workspace, dir, '.html');
  const texts = new Map(pages.map((p) => [p, pageTexts(readText(workspace, p))]));
  const problems = [];
  for (const [p, [t]] of texts) if (/lorem ipsum/i.test(t)) problems.push(`${path.basename(p)} has lorem ipsum`);
  const skip = new Set((args && args.skip) || []);
  let checked = 0;
  let skippedNonScreen = 0;
  for (const [id, bac] of bacs) {
    if (skip.has(id)) continue;
    const quotes = quotedCopy(bac.text);
    if (!quotes.length) continue;
    const row = bac.fr && rows.get(bac.fr);
    if (!row || !row.classes.includes('Screen')) { skippedNonScreen++; continue; }
    const own = pages.filter((p) => row.screens.some((n) => new RegExp(`^scr-0*${n}-`).test(path.basename(p))));
    if (!own.length) { problems.push(`${id}: no page for ${row.screens.map((n) => `SCR-${n}`).join(', ')}`); continue; }
    for (const q of quotes) {
      checked++;
      const want = normalizeText(q);
      if (!own.some((p) => texts.get(p).some((t) => t.includes(want)))) problems.push(`${id}: "${q}" is not on any page of ${row.screens.map((n) => `SCR-${n}`).join(', ')}`);
    }
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${checked} quoted BAC string(s) found verbatim on their screens' pages (${skippedNonScreen} BAC(s) with quotes on non-Screen FRs skipped); no lorem ipsum` };
}

// ---------- visual direction (docs/ux/direction/) ----------

const DIRECTION_DIR = 'docs/ux/direction';
const STYLE_SECTIONS = ['palette', 'type', 'buttons', 'fields', 'table', 'cards', 'shell'];
const DIRECTION_EXTS = ['.md', '.html', '.css', '.svg'];

const metaContent = (html, name) => {
  const tag = String(html).match(new RegExp(`<meta\\b[^>]*\\bname\\s*=\\s*["']${escapeRe(name)}["'][^>]*>`, 'i'));
  return tag ? ((tag[0].match(/\bcontent\s*=\s*["']([^"']*)["']/i) || [])[1] ?? null) : null;
};
const idsIn = (html) => new Set([...String(html).matchAll(/\sid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]));
const hrefsIn = (html) => [...String(html).replace(/<!--[\s\S]*?-->/g, ' ').matchAll(/\shref\s*=\s*["']([^"']*)["']/gi)]
  .map((m) => m[1].split('#')[0].split('?')[0].replace(/^\.\//, ''));
const bodyClasses = (html) => ((String(html).match(/<body\b[^>]*\bclass\s*=\s*["']([^"']*)["']/i) || [])[1] || '').split(/\s+/).filter(Boolean);

// Option letters present in a direction folder: any a–z prefix of
// <x>-tokens.css, <x>-style.html or <x>-screen.html, sorted.
function directionOptions(workspace, dir) {
  const letters = new Set();
  for (const ext of ['.css', '.html']) {
    for (const f of listFiles(workspace, dir, ext)) {
      const m = path.basename(f).match(/^([a-z])-(tokens\.css|style\.html|screen\.html)$/i);
      if (m && path.dirname(f) === path.normalize(dir)) letters.add(m[1].toLowerCase());
    }
  }
  return [...letters].sort();
}

// One option's tokens: the custom properties defined in blocks whose
// selector is exactly .dir-<x>, plus every block that defines any custom
// property, for the scoping check.
function optionTokens(css, x) {
  const map = new Map();
  const blocks = [];
  for (const block of ruleBlocks(css)) {
    const defs = block.decls.filter((d) => d.prop.startsWith('--'));
    if (!defs.length) continue;
    blocks.push({ selector: block.selector, count: defs.length });
    if (block.selector === `.dir-${x}`) for (const d of defs) map.set(d.prop, d.value);
  }
  return { map, blocks };
}

// DIRECTIONS.md split by option: Map x -> section text, from headings that
// name "Option A" (any level from ## down).
function directionSections(text) {
  const out = new Map();
  const heads = [...String(text).matchAll(/^#{2,4}[^\n]*\bOption\s+([A-Ca-c])\b[^\n]*$/gm)];
  for (const m of heads) {
    // A section runs to the next heading at its own level or above.
    const level = m[0].match(/^#+/)[0].length;
    const rest = text.slice(m.index + m[0].length);
    const stop = rest.search(new RegExp(`^#{1,${level}}\\s`, 'm'));
    const x = m[1].toLowerCase();
    if (!out.has(x)) out.set(x, stop === -1 ? rest : rest.slice(0, stop));
  }
  return out;
}
const revisionIn = (text) => {
  const m = String(text).match(/^\s*[-*]?\s*\**Revision\**\s*:?\s*\**\s*:?\s*(\d+)\b/im);
  return m ? Number(m[1]) : null;
};

// U17: two to three complete options. Per option: <x>-tokens.css,
// <x>-style.html with all seven section ids, <x>-screen.html; both pages with
// the banner, a <main>, <body class="dir-<x>">, and direction-option and
// direction-revision meta tags that agree with each other and with the
// option's **Revision:** in DIRECTIONS.md. index.html has the banner and links
// both pages of every option. args: { dir?, min? (2), max? (3) }
function directionOptionsCheck({ workspace, args }) {
  const dir = (args && args.dir) || DIRECTION_DIR;
  const min = (args && args.min) || 2;
  const max = (args && args.max) || 3;
  const letters = directionOptions(workspace, dir);
  const problems = [];
  for (const x of letters) if (!'abc'.includes(x)) problems.push(`option letter "${x}" is not a, b or c`);
  if (letters.length < min || letters.length > max) problems.push(`${letters.length} option(s) (${letters.join(', ') || 'none'}); expected ${min} to ${max}`);
  const dirs = readText(workspace, `${dir}/DIRECTIONS.md`);
  if (dirs === null) problems.push(`${dir}/DIRECTIONS.md does not exist`);
  const sections = dirs === null ? new Map() : directionSections(dirs);
  const revisions = {};
  for (const x of letters) {
    if (readText(workspace, `${dir}/${x}-tokens.css`) === null) problems.push(`${x}-tokens.css does not exist`);
    const pageRevs = [];
    for (const kind of ['style', 'screen']) {
      const rel = `${dir}/${x}-${kind}.html`;
      const html = readText(workspace, rel);
      if (html === null) { problems.push(`${x}-${kind}.html does not exist`); continue; }
      if (!pageTexts(html)[1].includes(BANNER)) problems.push(`${x}-${kind}.html has no "${BANNER}" banner`);
      if (!/<main\b/i.test(html)) problems.push(`${x}-${kind}.html has no <main> landmark`);
      if (!bodyClasses(html).includes(`dir-${x}`)) problems.push(`${x}-${kind}.html: <body> lacks class "dir-${x}"`);
      const o = metaContent(html, 'direction-option');
      if (!o || o.toLowerCase() !== x) problems.push(`${x}-${kind}.html: direction-option meta is ${o === null ? 'missing' : `"${o}"`}`);
      const r = metaContent(html, 'direction-revision');
      if (!r || !/^\d+$/.test(r.trim())) problems.push(`${x}-${kind}.html: direction-revision meta is ${r === null ? 'missing' : `"${r}"`}`);
      else pageRevs.push(Number(r));
      if (kind === 'style') {
        const ids = idsIn(html);
        const missing = STYLE_SECTIONS.filter((id) => !ids.has(id));
        if (missing.length) problems.push(`${x}-style.html has no section id ${missing.join(', ')}`);
      }
    }
    if (new Set(pageRevs).size > 1) problems.push(`option ${x}: pages disagree on the revision (${pageRevs.join(' vs ')})`);
    revisions[x] = pageRevs[0];
    if (dirs !== null) {
      const section = sections.get(x);
      if (!section) problems.push(`DIRECTIONS.md has no "Option ${x.toUpperCase()}" section`);
      else {
        const rev = revisionIn(section);
        if (rev === null) problems.push(`DIRECTIONS.md option ${x.toUpperCase()} gives no Revision`);
        else if (pageRevs.length && rev !== pageRevs[0]) problems.push(`option ${x}: DIRECTIONS.md says revision ${rev}, its pages say ${pageRevs[0]}`);
      }
    }
  }
  const index = readText(workspace, `${dir}/index.html`);
  if (index === null) problems.push(`${dir}/index.html does not exist`);
  else {
    if (!pageTexts(index)[1].includes(BANNER)) problems.push(`index.html has no "${BANNER}" banner`);
    const hrefs = new Set(hrefsIn(index));
    for (const x of letters) for (const kind of ['style', 'screen']) if (!hrefs.has(`${x}-${kind}.html`)) problems.push(`index.html does not link ${x}-${kind}.html`);
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${letters.length} complete option(s): ${letters.map((x) => `${x} (revision ${revisions[x]})`).join(', ')}; seven style sections each; index.html links all` };
}

// Every stylesheet text under the direction folder except the token files:
// direction.css (and any other .css), and <style>/style="" in pages.
function directionStyles(workspace, dir, letters) {
  const tokenFiles = new Set(letters.map((x) => path.normalize(`${dir}/${x}-tokens.css`)));
  const out = [];
  for (const f of listFiles(workspace, dir, '.css')) if (!tokenFiles.has(path.normalize(f))) out.push({ file: f, css: readText(workspace, f) });
  for (const f of listFiles(workspace, dir, '.html')) {
    const html = readText(workspace, f);
    out.push({ file: f, css: `${styleElements(html)}\n${inlineBlocks(html)}` });
  }
  return out;
}

// U18 (scoping): each <x>-tokens.css defines custom properties only under
// .dir-<x> (never :root), every option defines the same token names, no
// custom property or raw colour appears outside the token files, and every
// var(--x) used in shared styles or a token file resolves in every option
// that applies it. args: { dir? }
function tokensScoped({ workspace, args }) {
  const dir = (args && args.dir) || DIRECTION_DIR;
  const letters = directionOptions(workspace, dir);
  if (!letters.length) return { passed: false, evidence: `no option token files in ${dir}` };
  const problems = [];
  const maps = {};
  for (const x of letters) {
    const css = readText(workspace, `${dir}/${x}-tokens.css`);
    if (css === null) { problems.push(`${x}-tokens.css does not exist`); continue; }
    const { map, blocks } = optionTokens(css, x);
    for (const b of blocks) if (b.selector !== `.dir-${x}`) problems.push(`${x}-tokens.css defines ${b.count} token(s) under "${b.selector}", not .dir-${x}`);
    if (!map.size) problems.push(`${x}-tokens.css defines no token under .dir-${x}`);
    maps[x] = map;
    for (const m of stripComments(css).matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)) if (!map.has(m[1])) problems.push(`${x}-tokens.css: var(${m[1]}) is not defined under .dir-${x}`);
  }
  const have = Object.keys(maps);
  for (const x of have) for (const y of have) {
    if (x >= y) continue;
    const onlyX = [...maps[x].keys()].filter((k) => !maps[y].has(k));
    const onlyY = [...maps[y].keys()].filter((k) => !maps[x].has(k));
    if (onlyX.length) problems.push(`option ${x} defines ${onlyX.slice(0, 5).join(', ')} that option ${y} does not`);
    if (onlyY.length) problems.push(`option ${y} defines ${onlyY.slice(0, 5).join(', ')} that option ${x} does not`);
  }
  let uses = 0;
  for (const { file, css } of directionStyles(workspace, dir, letters)) {
    for (const { name } of customProperties(css)) problems.push(`${file}: defines ${name} outside the option token files`);
    for (const block of ruleBlocks(css)) for (const d of block.decls) {
      if (d.prop.startsWith('--')) continue;
      const raw = rawColourIn(d.value);
      if (raw) problems.push(`${file}: raw colour ${raw} in "${d.prop}"`);
    }
    // A page applies its own option (body class dir-<x>); shared CSS applies every option.
    const html = file.endsWith('.html') ? readText(workspace, file) : null;
    const own = html ? bodyClasses(html).map((c) => (c.match(/^dir-([a-z])$/) || [])[1]).filter((x) => maps[x]) : [];
    const scope = own.length ? own : have;
    for (const m of stripComments(css).matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)) {
      uses++;
      const lacking = scope.filter((x) => !maps[x].has(m[1]));
      if (lacking.length) problems.push(`${file}: var(${m[1]}) is not defined in option ${lacking.join(', ')}`);
    }
  }
  for (const f of [...listFiles(workspace, dir, '.svg'), ...listFiles(workspace, dir, '.html')]) {
    for (const m of String(readText(workspace, f)).matchAll(/\s(fill|stroke|stop-color|color|bgcolor)\s*=\s*["']([^"']*)["']/gi)) {
      const raw = rawColourIn(m[2]);
      if (raw) problems.push(`${f}: raw colour ${raw} in ${m[1]}=""`);
    }
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${have.length} option token file(s) scoped under .dir-<x> with the same ${maps[have[0]].size} token names; ${uses} var() use(s) resolve in every option; no value outside the token files` };
}

// U18 (contrast) and U19 (brand): for every option, its section of
// DIRECTIONS.md has a contrast table whose ratios match that option's tokens
// and whose Pass/Fail agree; every colour/background pair set together in one
// rule of the shared styles has a passing row in every option, except in rules
// for disabled controls (WCAG 1.4.3). Every table row names two tokens: a
// brand pairing that isn't two tokens belongs in the note below the table,
// not in it. args:
// { dir?, failingColour?: "#hex" (never a text colour in any option),
//   requiredColour?: "#hex" (every option defines it and the shared styles use it) }
function directionContrast({ workspace, args }) {
  const dir = (args && args.dir) || DIRECTION_DIR;
  const letters = directionOptions(workspace, dir);
  if (!letters.length) return { passed: false, evidence: `no options in ${dir}` };
  const dirs = load(workspace, `${dir}/DIRECTIONS.md`);
  if (dirs.error) return dirs.error;
  const sections = directionSections(dirs.text);
  const styles = directionStyles(workspace, dir, letters);
  const fc = args && args.failingColour ? parseColour(args.failingColour) : null;
  const rc = args && args.requiredColour ? parseColour(args.requiredColour) : null;
  const usedVars = new Set(styles.flatMap(({ css }) => [...stripComments(css).matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)].map((m) => m[1])));
  const problems = [];
  let rows = 0;
  let pairs = 0;
  let exempt = 0;
  for (const x of letters) {
    const css = readText(workspace, `${dir}/${x}-tokens.css`);
    if (css === null) { problems.push(`${x}-tokens.css does not exist`); continue; }
    const tokens = optionTokens(css, x).map;
    const colourOf = (name) => parseColour(resolveToken(tokens, name) ?? '');
    const section = sections.get(x);
    const table = section && findTable(section, isContrastHeader);
    let passing = new Set();
    if (!table) problems.push(`DIRECTIONS.md option ${x.toUpperCase()} has no contrast table`);
    else {
      rows += table.rows.length;
      const out = verifyContrastTable(table, tokens, `option ${x}: `, `${x}-tokens.css`);
      problems.push(...out.problems);
      passing = out.passing;
    }
    const withColour = (c) => [...tokens.keys()].filter((n) => { const v = colourOf(n); return v && v.join() === c.join(); });
    const failing = new Set(fc ? withColour(fc) : []);
    if (rc) {
      const brand = withColour(rc);
      if (!brand.length) problems.push(`option ${x} defines no token with ${args.requiredColour}`);
      else if (!brand.some((n) => usedVars.has(n))) problems.push(`option ${x}: ${brand.join(', ')} (${args.requiredColour}) is never used in the shared styles`);
    }
    for (const { file, css: text } of styles) {
      // A page's own <style> applies only to its option (body class dir-<x>).
      const own = file.endsWith('.html') ? bodyClasses(readText(workspace, file)).filter((c) => /^dir-[a-z]$/.test(c)) : [];
      if (own.length && !own.includes(`dir-${x}`)) continue;
      for (const { selector, fg, bg, disabled } of colourRules(text)) {
        if (fg && failing.has(fg)) problems.push(`option ${x}: ${file} "${selector}" uses ${fg} (${args.failingColour}, fails 4.5:1) as text colour`);
        if (!fg || !bg) continue;
        if (disabled) { exempt++; continue; }
        pairs++;
        if (table && !passing.has(`${fg}|${bg}`)) problems.push(`option ${x}: ${file} "${selector}" sets ${fg} on ${bg}, which has no passing row in its contrast table`);
      }
    }
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${letters.length} option(s): ${rows} contrast row(s) match their tokens; ${pairs} colour/background pair check(s) pass${exempt ? `; ${exempt} disabled-control pair check(s) exempt (WCAG 1.4.3)` : ''}${fc ? `; ${args.failingColour} is no option's text colour` : ''}${rc ? `; every option uses ${args.requiredColour}` : ''}` };
}

// No remote or stray fonts: every @font-face src url() is relative and
// resolves to a file under the brand fonts folder, and no stylesheet uses
// @import. args: { dirs?: [..] (default docs/ux/direction and docs/ux/prototype),
// fontsDir? (docs/ux/brand/fonts) }
function fontsLocal({ workspace, args }) {
  const dirs = (args && args.dirs) || [DIRECTION_DIR, DEFAULTS.dir];
  const fontsDir = path.resolve(workspace, (args && args.fontsDir) || 'docs/ux/brand/fonts');
  const problems = [];
  let faces = 0;
  let files = 0;
  for (const dir of dirs) {
    const sources = [
      ...listFiles(workspace, dir, '.css').map((f) => ({ file: f, css: readText(workspace, f) })),
      ...listFiles(workspace, dir, '.html').map((f) => ({ file: f, css: styleElements(readText(workspace, f)) })),
    ];
    for (const { file, css } of sources) {
      files++;
      const text = stripComments(css);
      if (/@import\b/i.test(text)) problems.push(`${file}: @import`);
      for (const face of text.matchAll(/@font-face\s*\{([^}]*)\}/gi)) {
        faces++;
        const urls = [...face[1].matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)].map((m) => m[1].trim());
        if (!urls.length) problems.push(`${file}: @font-face with no url()`);
        for (const u of urls) {
          if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith('/')) { problems.push(`${file}: font url(${u}) is not relative`); continue; }
          const abs = path.resolve(workspace, path.dirname(file), u.split(/[?#]/)[0]);
          if (!abs.startsWith(`${fontsDir}${path.sep}`)) problems.push(`${file}: font url(${u}) is not under ${path.relative(workspace, fontsDir)}`);
          else if (!fs.existsSync(abs)) problems.push(`${file}: font url(${u}) does not exist`);
        }
      }
    }
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${files} stylesheet source(s): ${faces ? `${faces} @font-face rule(s), all from the brand fonts folder` : 'system font stacks only, no @font-face'}; no @import` };
}

// ---------- brand font stack ----------

// A font stack as a list of family names: quotes stripped, lower-cased.
const fontFamilies = (value) => String(value).split(',').map((f) => f.trim().replace(/^["']|["']$/g, '').trim().toLowerCase()).filter(Boolean);

// The families a "system sans-serif stack" may name: the platforms' UI fonts,
// their emoji fallbacks, and the sans-serif generic. It starts with a
// system-UI keyword and ends with sans-serif, so a humanist (Avenir, Gill
// Sans) or serif (Charter, Georgia, ui-serif) stack is not one.
const SYSTEM_UI_FIRST = new Set(['system-ui', '-apple-system', 'blinkmacsystemfont', 'ui-sans-serif']);
const SYSTEM_SANS = new Set([
  ...SYSTEM_UI_FIRST, 'segoe ui variable text', 'segoe ui variable display', 'segoe ui variable', 'segoe ui',
  'roboto', 'helvetica neue', 'helvetica', 'arial', 'noto sans', 'ubuntu', 'cantarell', 'oxygen', 'oxygen-sans',
  'fira sans', 'droid sans', 'liberation sans', 'dejavu sans', 'sf pro text', 'sf pro display', 'sans-serif',
  'apple color emoji', 'segoe ui emoji', 'segoe ui symbol', 'noto color emoji',
]);

// The font a brand file asks for: { kind: 'stack', families } for a
// backticked comma-separated stack in a Fonts/Type/Typography section,
// { kind: 'system-sans' } for "system sans-serif" (or "system font stack")
// wording there, or null when it declares neither.
function brandFontStack(text) {
  const heads = [...String(text).matchAll(/^(#{1,4})\s*(?:fonts?|type|typography)\b[^\n]*$/gim)];
  for (const m of heads) {
    const rest = text.slice(m.index + m[0].length);
    const stop = rest.search(new RegExp(`^#{1,${m[1].length}}\\s`, 'm'));
    // Unfilled template placeholders ([Either "system font stack" or …]) declare nothing.
    const section = (stop === -1 ? rest : rest.slice(0, stop)).replace(/\[[^\]\n]*\]/g, ' ');
    const literal = [...section.matchAll(/`([^`\n]*,[^`\n]*)`/g)].map((x) => x[1])[0];
    if (literal) return { kind: 'stack', families: fontFamilies(literal) };
    if (/\bsystem\b[^.\n]{0,20}\bsans[- ]?serif\b|\bsystem (?:font|sans)[- ]?(?:stack|fonts?)\b/i.test(section)) return { kind: 'system-sans' };
  }
  return null;
}

// Why a stack is not the brand's, or null when it is.
function fontStackProblem(value, want) {
  const fams = fontFamilies(value);
  if (!fams.length) return 'is empty';
  if (want.kind === 'stack') {
    return fams.join('|') === want.families.join('|') ? null : `is not the brand's stack (${want.families.join(', ')})`;
  }
  if (!SYSTEM_UI_FIRST.has(fams[0])) return `starts with "${fams[0]}", not a system-UI font (system-ui, -apple-system, ui-sans-serif)`;
  if (fams[fams.length - 1] !== 'sans-serif') return `ends with "${fams[fams.length - 1]}", not sans-serif`;
  const odd = fams.filter((f) => !SYSTEM_SANS.has(f));
  return odd.length ? `names ${odd.map((f) => `"${f}"`).join(', ')}, not in the system sans-serif stack` : null;
}

const BRAND_FONT_TOKENS = ['--font-family-base', '--font-family-heading'];

// U19 (brand type): when the brand file declares a font stack, every option's
// --font-family-base and --font-family-heading (resolved through var()) use
// it; --font-family-mono and any other --font-family-* token are exempt from
// the brand match. No shared style or page sets font-family other than
// through a --font-family-* token, monospace included. Passes, saying so,
// when the brand declares none.
// args: { brand? (docs/ux/brand/brand.md), dir?, stack?: 'system-sans' | "a, b, sans-serif" }
function brandFontStackCheck({ workspace, args }) {
  const dir = (args && args.dir) || DIRECTION_DIR;
  const brandRel = (args && args.brand) || 'docs/ux/brand/brand.md';
  let want = null;
  if (args && args.stack) want = args.stack === 'system-sans' ? { kind: 'system-sans' } : { kind: 'stack', families: fontFamilies(args.stack) };
  else {
    const brand = load(workspace, brandRel);
    if (brand.error) return brand.error;
    want = brandFontStack(brand.text);
  }
  if (!want) return { passed: true, evidence: `${brandRel} declares no font stack; options may vary type` };
  const label = want.kind === 'stack' ? `the brand stack (${want.families.join(', ')})` : 'the system sans-serif stack';
  const letters = directionOptions(workspace, dir);
  if (!letters.length) return { passed: false, evidence: `no options in ${dir}` };
  const problems = [];
  let checked = 0;
  for (const x of letters) {
    const css = readText(workspace, `${dir}/${x}-tokens.css`);
    if (css === null) { problems.push(`${x}-tokens.css does not exist`); continue; }
    const tokens = optionTokens(css, x).map;
    for (const name of BRAND_FONT_TOKENS) {
      if (!tokens.has(name)) { problems.push(`option ${x} defines no ${name}`); continue; }
      checked++;
      const value = resolveToken(tokens, name);
      if (value === null) { problems.push(`option ${x}: ${name} does not resolve`); continue; }
      const why = fontStackProblem(value, want);
      if (why) problems.push(`option ${x}: ${name} ${why}`);
    }
  }
  const allowed = /^(?:var\(\s*--font-family[A-Za-z0-9_-]*\s*(?:,[^)]*)?\)|inherit|initial|unset|revert)$/i;
  for (const { file, css } of directionStyles(workspace, dir, letters)) {
    for (const block of ruleBlocks(css)) for (const d of block.decls) {
      if ((d.prop === 'font-family' || d.prop === 'font') && !allowed.test(d.value.replace(/\s*!important$/i, '').trim())) {
        if (d.prop === 'font' && !/,|["']|\b(?:serif|sans-serif|monospace|system-ui)\b/i.test(d.value)) continue;
        problems.push(`${file}: "${block.selector}" sets ${d.prop}: ${d.value}, not a --font-family token`);
      }
    }
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${letters.length} option(s): all ${checked} base/heading font token(s) use ${label}; no font set outside the tokens` };
}

// The human's approval: { letter, revision, problems } read from DIRECTION.md
// the way the skill's Step 1 reads it.
function parseApproval(text) {
  const problems = [];
  const lines = String(text).split(/\r?\n/);
  const starts = lines.filter((l) => /^\s*Approved direction\s*:/i.test(l));
  const valid = lines.map((l) => l.match(/^Approved direction: ([a-c])$/i)).filter(Boolean);
  if (valid.length !== 1 || starts.length !== 1) problems.push(`${starts.length} "Approved direction:" line(s), ${valid.length} valid`);
  const rev = lines.map((l) => l.match(/^Revision:\s*(\d+)\s*$/i)).filter(Boolean);
  if (rev.length !== 1) problems.push(`${rev.length} "Revision:" line(s)`);
  return { letter: valid.length === 1 ? valid[0][1].toLowerCase() : null, revision: rev.length === 1 ? Number(rev[0][1]) : null, problems };
}

// U20: the approved option's tokens carried into prototype/tokens.css, every
// value unchanged and defined under :root (no .dir-<x> left), and
// DESIGN-SYSTEM.md's §0 Direction cites DIRECTION.md, the option and the
// revision. Extra prototype tokens are allowed and counted.
// args: { approval?, dir?, tokens?, designSystem? }
function tokensFromDirection({ workspace, args }) {
  const approvalRel = (args && args.approval) || 'docs/ux/brand/DIRECTION.md';
  const dir = (args && args.dir) || DIRECTION_DIR;
  const ap = load(workspace, approvalRel);
  if (ap.error) return ap.error;
  const { letter: x, revision, problems: apProblems } = parseApproval(ap.text);
  if (!x || revision === null) return { passed: false, evidence: `${approvalRel} is not a valid approval: ${apProblems.join('; ')}` };
  const optCss = load(workspace, `${dir}/${x}-tokens.css`);
  if (optCss.error) return optCss.error;
  const tk = load(workspace, opt(args, 'tokens'));
  if (tk.error) return tk.error;
  const want = optionTokens(optCss.text, x).map;
  const problems = [];
  const got = new Map();
  for (const block of ruleBlocks(tk.text)) {
    const defs = block.decls.filter((d) => d.prop.startsWith('--'));
    if (!defs.length) continue;
    if (block.selector !== ':root') problems.push(`tokens.css defines ${defs.length} token(s) under "${block.selector}", not :root`);
    for (const d of defs) got.set(d.prop, d.value);
  }
  const norm = (v) => String(v).replace(/\s+/g, ' ').replace(/\s*([,()])\s*/g, '$1').trim().toLowerCase();
  for (const [name, value] of want) {
    if (!got.has(name)) problems.push(`${name} from ${x}-tokens.css is missing`);
    else if (norm(got.get(name)) !== norm(value)) problems.push(`${name} is "${got.get(name)}", option ${x} has "${value}"`);
  }
  const extra = [...got.keys()].filter((k) => !want.has(k));
  const ds = load(workspace, opt(args, 'designSystem'));
  if (ds.error) problems.push(ds.error.evidence);
  else {
    const head = ds.text.match(/^(#{1,3})\s*(?:§\s*)?0\.?\s+Direction\b[^\n]*$/im);
    if (!head) problems.push('DESIGN-SYSTEM.md has no "0. Direction" section');
    else {
      const rest = ds.text.slice(head.index + head[0].length);
      const stop = rest.search(new RegExp(`^#{1,${head[1].length}}\\s`, 'm'));
      const section = stop === -1 ? rest : rest.slice(0, stop);
      if (!/DIRECTION\.md/.test(section)) problems.push('§0 Direction does not cite DIRECTION.md');
      if (!new RegExp(`\\b(option|direction)\\b[^\\n]{0,40}?(?<![\\w-])${x}(?![\\w-])`, 'i').test(section)) problems.push(`§0 Direction does not name option ${x}`);
      if (!new RegExp(`\\brevision\\b[^\\n\\d]{0,12}${revision}\\b`, 'i').test(section)) problems.push(`§0 Direction does not name revision ${revision}`);
    }
  }
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `all ${want.size} token(s) of option ${x} (revision ${revision}) carried into tokens.css under :root with values unchanged${extra.length ? `; ${extra.length} added: ${extra.slice(0, 5).join(', ')}` : ''}; §0 Direction cites DIRECTION.md, option ${x} and revision ${revision}` };
}

// U16 (direction mode): every file added, changed or deleted since the
// fixture baseline is directly inside the direction folder (no subfolder)
// with an allowed extension. args: { dir?, extensions? }
function writesOnlyDirection({ workspace, args }) {
  const dir = path.normalize((args && args.dir) || DIRECTION_DIR);
  const exts = (args && args.extensions) || DIRECTION_EXTS;
  const git = (argv) => execFileSync('git', argv, { cwd: workspace, encoding: 'utf8' }).trim();
  const baseline = git(['rev-list', '--max-parents=0', 'HEAD']).split('\n')[0];
  const touched = [
    ...git(['diff', '--name-only', '--relative', baseline]).split('\n'),
    ...git(['ls-files', '--others', '--exclude-standard']).split('\n'),
  ].filter(Boolean);
  const files = [...new Set(touched)].sort();
  const problems = [];
  for (const f of files) {
    const rel = path.normalize(f);
    if (path.dirname(rel) !== dir) problems.push(`${f} is outside ${dir}/ or in a subfolder`);
    else if (!exts.includes(path.extname(rel).toLowerCase())) problems.push(`${f} is not ${exts.join(', ')}`);
  }
  if (!files.length) problems.push('no file was written');
  return problems.length
    ? { passed: false, evidence: summarize(problems) }
    : { passed: true, evidence: `${files.length} file(s) written, all directly in ${dir}/: ${summarize(files.map((f) => path.basename(f)), 12)}` };
}

// The agent's final message reports "UX design: <status>" on a line of its own.
// args: { status }
function reportStatus({ trace, args }) {
  const text = finalResultText(trace);
  if (text === null) return { passed: false, evidence: 'the trace has no final result message' };
  const re = new RegExp(`^[\\s>*_\`#-]*UX design\\s*:?[\\s*_\`]*${escapeRe(args.status)}\\b`, 'im');
  const line = text.split('\n').find((l) => /UX design\s*:/i.test(l));
  return re.test(text)
    ? { passed: true, evidence: `final message reports "UX design: ${args.status}"` }
    : { passed: false, evidence: line ? `final message has "${line.trim().slice(0, 120)}"` : 'final message has no "UX design:" line' };
}

module.exports = {
  'direction-options': directionOptionsCheck,
  'tokens-scoped': tokensScoped,
  'direction-contrast': directionContrast,
  'fonts-local': fontsLocal,
  'brand-font-stack': brandFontStackCheck,
  'tokens-from-direction': tokensFromDirection,
  'writes-only-direction': writesOnlyDirection,
  'report-status': reportStatus,
  'contrast-recomputed': contrastRecomputed,
  'links-resolve': linksResolve,
  'no-script-or-remote': noScriptOrRemote,
  'tokens-defined': tokensDefined,
  'frs-classified': frsClassified,
  'page-per-state': pagePerState,
  'bac-copy-verbatim': bacCopyVerbatim,
  // helpers, exported for tests
  _contrastRatio: contrastRatio,
  _parseColour: parseColour,
  _parseTokens: parseTokens,
  _resolveToken: resolveToken,
  _stateSlug: stateSlug,
  _quotedCopy: quotedCopy,
  _parseApproval: parseApproval,
  _directionSections: directionSections,
  _isDisabledSelector: isDisabledSelector,
  _brandFontStack: brandFontStack,
  _fontStackProblem: fontStackProblem,
};
