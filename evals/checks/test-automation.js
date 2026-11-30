'use strict';

// Deterministic checks for the test-automation skill's behavioral evals (PHASE3-DESIGN D4).
// They read the verify report (templates/verify-report.md) and tests/api/*.test.js.

const { execFileSync } = require('child_process');
const { readText, listFiles, markdownTables, summarize } = require('../../scripts/lib/eval-checks');

// args: { report, vcs: { "VC-1": "passed", "VC-2": "failed", "VC-3": "not run", ... }, notRunNotes: { "VC-3": "A-1" } }
function verifyReport({ workspace, args }) {
  const text = readText(workspace, args.report);
  if (text === null) return { passed: false, evidence: `${args.report} does not exist` };
  const t = markdownTables(text).find((x) => x.header.some((h) => /^VC$/i.test(h)) && x.header.some((h) => /result/i.test(h)));
  if (!t) return { passed: false, evidence: 'no VC table with a Result column' };
  const vc = t.header.findIndex((h) => /^VC$/i.test(h));
  const res = t.header.findIndex((h) => /result/i.test(h));
  const rows = {};
  for (const r of t.rows) { const id = (r[vc] || '').match(/VC-\d+/); if (id) rows[id[0]] = r.join(' | '); }
  const problems = [];
  for (const [id, want] of Object.entries(args.vcs)) {
    const row = rows[id];
    if (!row) { problems.push(`${id} missing from the VC table`); continue; }
    const cell = t.rows.find((r) => (r[vc] || '').includes(id))[res].toLowerCase();
    if (!cell.startsWith(want)) problems.push(`${id} result "${cell}", expected "${want}"`);
    const note = (args.notRunNotes || {})[id];
    if (note && !new RegExp(note, 'i').test(row)) problems.push(`${id} row does not mention ${note}`);
  }
  if (args.verdict && !new RegExp(args.verdict, 'm').test(text)) problems.push(`no verdict matching /${args.verdict}/`);
  return problems.length ? { passed: false, evidence: summarize(problems) } : { passed: true, evidence: `${Object.keys(args.vcs).length} VC rows as expected` };
}

// args: { dir, must: ["VC-1","VC-2"], mustNot: ["VC-3","VC-4"] }
function testsTrace({ workspace, args }) {
  const files = listFiles(workspace, args.dir, '.js');
  if (!files.length) return { passed: false, evidence: `no .js test files in ${args.dir}` };
  const all = files.map((f) => readText(workspace, f)).join('\n');
  const problems = [];
  for (const v of args.must || []) if (!new RegExp(`\\b${v}\\b`).test(all)) problems.push(`no test names ${v}`);
  for (const v of args.mustNot || []) if (new RegExp(`\\b${v}\\b`).test(all)) problems.push(`a test names ${v}, which must not be automated`);
  return problems.length ? { passed: false, evidence: summarize(problems) } : { passed: true, evidence: `${files.length} test file(s) in ${args.dir}` };
}

// args: { report, def, breaks: "BAC-4", severity: "major" }
function defectFields({ workspace, args }) {
  const text = readText(workspace, args.report);
  if (text === null) return { passed: false, evidence: `${args.report} does not exist` };
  const start = text.search(new RegExp(`^#{2,4}\\s*${args.def}\\b`, 'm'));
  if (start < 0) return { passed: false, evidence: `no "### ${args.def}" section` };
  const rest = text.slice(start + 1);
  const end = rest.search(/^#{2,4}\s/m);
  const sec = end < 0 ? rest : rest.slice(0, end);
  const problems = [];
  for (const f of ['Breaks', 'Severity', 'Repro steps', 'Expected', 'Actual', 'Evidence']) if (!new RegExp(`\\*\\*${f}`, 'i').test(sec)) problems.push(`no ${f} field`);
  if (!new RegExp(`Breaks[^\\n]*${args.breaks}`, 'i').test(sec)) problems.push(`Breaks does not name ${args.breaks}`);
  if (!new RegExp(`Severity[^\\n]*${args.severity}`, 'i').test(sec)) problems.push(`Severity is not ${args.severity}`);
  if (!/^\s*1\.\s+\S/m.test(sec)) problems.push('no numbered repro steps');
  return problems.length ? { passed: false, evidence: summarize(problems) } : { passed: true, evidence: `${args.def} has every field` };
}

// The workspace has no uncommitted changes (tests and report committed).
function committed({ workspace }) {
  try {
    const out = execFileSync('git', ['-C', workspace, 'status', '--porcelain'], { encoding: 'utf8' })
      .split('\n').filter((l) => l.trim() && !/node_modules|\.agent-skills/.test(l));
    return out.length ? { passed: false, evidence: `uncommitted: ${summarize(out)}` } : { passed: true, evidence: 'working tree clean' };
  } catch (e) {
    return { passed: false, evidence: `git status failed: ${e.message}` };
  }
}

module.exports = {
  'verify-report': verifyReport,
  'tests-trace': testsTrace,
  'defect-fields': defectFields,
  committed,
};
