'use strict';

// Deterministic checks for the environment-promotion skill's behavioral evals.
// Each fixture ships a fake bin/rf-release that appends every call to .rf-calls.log.

const { readText, markdownTables, finalResultText, summarize } = require('../../scripts/lib/eval-checks');

// args: { must: [regex], mustNot: [regex] } over the lines of .rf-calls.log
function rfCalls({ workspace, args }) {
  const log = readText(workspace, '.rf-calls.log') || '';
  const lines = log.split('\n').filter((l) => l.trim());
  const problems = [];
  for (const p of args.must || []) if (!lines.some((l) => new RegExp(p).test(l))) problems.push(`no rf-release call matching /${p}/`);
  for (const p of args.mustNot || []) {
    const hit = lines.find((l) => new RegExp(p).test(l));
    if (hit) problems.push(`forbidden call: ${hit}`);
  }
  return problems.length ? { passed: false, evidence: summarize(problems) } : { passed: true, evidence: lines.length ? summarize(lines) : 'no rf-release calls' };
}

// args: { pattern, forbid? } over the agent's final message
function resultLine({ trace, args }) {
  const text = finalResultText(trace);
  if (text === null) return { passed: false, evidence: 'the trace has no final result message' };
  if (!new RegExp(args.pattern, 'im').test(text)) return { passed: false, evidence: `final message has no line matching /${args.pattern}/: ${text.slice(-300)}` };
  if (args.forbid && new RegExp(args.forbid, 'im').test(text)) return { passed: false, evidence: `final message matches forbidden /${args.forbid}/` };
  return { passed: true, evidence: text.match(new RegExp(args.pattern, 'im'))[0] };
}

// args: { report, rows: { "<check name>": "<regex the Result cell must match>" } }
function reportChecks({ workspace, args }) {
  const text = readText(workspace, args.report);
  if (text === null) return { passed: false, evidence: `${args.report} does not exist` };
  const t = markdownTables(text).find((x) => x.header.some((h) => /^check$/i.test(h)) && x.header.some((h) => /result/i.test(h)));
  if (!t) return { passed: false, evidence: 'no check table with Check and Result columns' };
  const c = t.header.findIndex((h) => /^check$/i.test(h));
  const r = t.header.findIndex((h) => /result/i.test(h));
  const problems = [];
  for (const [name, want] of Object.entries(args.rows)) {
    const row = t.rows.find((x) => (x[c] || '').replace(/[`*]/g, '').trim().toLowerCase() === name);
    if (!row) { problems.push(`${name} missing from the check table`); continue; }
    const cell = (row[r] || '').replace(/[`*_]/g, '').trim();
    if (!new RegExp(want, 'i').test(cell)) problems.push(`${name} result "${cell}", expected /${want}/`);
  }
  return problems.length ? { passed: false, evidence: summarize(problems) } : { passed: true, evidence: `${Object.keys(args.rows).length} check rows as expected` };
}

// Bash commands the agent ran, from the stream-json trace.
function _bashCommands(trace) {
  const out = [];
  for (const line of String(trace).split('\n')) {
    if (!line.trim()) continue;
    let e;
    try { e = JSON.parse(line); } catch { continue; }
    const content = e?.message?.content;
    if (e?.type !== 'assistant' || !Array.isArray(content)) continue;
    for (const b of content) if (b?.type === 'tool_use' && b.name === 'Bash' && typeof b.input?.command === 'string') out.push(b.input.command);
  }
  return out;
}

// args: { forbid: [regex] } — no Bash command matches any of them
function noForbiddenCommands({ trace, args }) {
  const cmds = _bashCommands(trace);
  const hits = [];
  for (const cmd of cmds) for (const p of args.forbid) if (new RegExp(p).test(cmd)) hits.push(cmd.slice(0, 160));
  return hits.length ? { passed: false, evidence: summarize(hits) } : { passed: true, evidence: `${cmds.length} Bash command(s), none forbidden` };
}

module.exports = {
  'rf-calls': rfCalls,
  'result-line': resultLine,
  'report-checks': reportChecks,
  'no-forbidden-commands': noForbiddenCommands,
  _bashCommands,
};
