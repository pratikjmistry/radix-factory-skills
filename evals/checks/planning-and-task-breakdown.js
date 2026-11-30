'use strict';

// Deterministic checks for the planning-and-task-breakdown skill's factory-mode evals
// (PHASE3-DESIGN D2). They read docs/PLAN.md in the shape of templates/plan.md:
// a Slices table, one "### T-n <title>" block per task with "- Traces:" and
// "- Status:" lines, and a "Not in this plan" table.

const fs = require('fs');
const path = require('path');
const { readText, markdownTables, summarize } = require('../../scripts/lib/eval-checks');

const PLAN = 'docs/PLAN.md';
const ids = (text, kind) => [...String(text).matchAll(new RegExp(`\\b${kind}-0*(\\d+)\\b`, 'g'))].map((m) => `${kind}-${m[1]}`);
const range = (kind, from, to) => Array.from({ length: to - from + 1 }, (_, i) => `${kind}-${from + i}`);

function loadPlan(workspace) {
  const text = readText(workspace, PLAN);
  return text === null ? { error: `${PLAN} does not exist` } : { text };
}

// Task blocks: "### T-n title" up to the next heading of level 2 or 3.
function tasks(text) {
  const out = [];
  const re = /^###\s+(T-\d+)\b(.*)$/gm;
  const heads = [...text.matchAll(re)];
  heads.forEach((m, i) => {
    const start = m.index;
    const nextHead = text.slice(start + m[0].length).search(/^#{2,3}\s/m);
    const end = nextHead < 0 ? text.length : start + m[0].length + nextHead;
    const body = text.slice(start, end);
    const line = (name) => (body.match(new RegExp(`^\\s*-\\s*${name}:\\s*(.*)$`, 'mi')) || [])[1] || '';
    out.push({ id: m[1], title: m[2].trim(), body, traces: line('Traces'), status: line('Status') });
  });
  return out;
}

function section(text, title) {
  const m = text.match(new RegExp(`^##\\s+\\d*\\.?\\s*${title}[^\\n]*\\n([\\s\\S]*?)(?=^##\\s|$(?![\\s\\S]))`, 'mi'));
  return m ? m[1] : '';
}

// args: { from, to } FR numbers that must each appear in a task's Traces line or in "Not in this plan".
function everyFrTraced({ workspace, args }) {
  const p = loadPlan(workspace); if (p.error) return { passed: false, evidence: p.error };
  const traced = new Set(tasks(p.text).flatMap((t) => ids(t.traces, 'FR')));
  const notIn = new Set(ids(section(p.text, 'Not in this plan'), 'FR'));
  const missing = range('FR', args.from, args.to).filter((f) => !traced.has(f) && !notIn.has(f));
  return missing.length
    ? { passed: false, evidence: `FRs in no task's Traces line and not in "Not in this plan": ${missing.join(', ')}` }
    : { passed: true, evidence: `FR-${args.from}..FR-${args.to} each traced by a task or listed as not in this plan` };
}

// args: { vcs: [...] } Covered scenario VCs, each in exactly one slice's "VCs verified" cell.
function coveredVcsOneSlice({ workspace, args }) {
  const p = loadPlan(workspace); if (p.error) return { passed: false, evidence: p.error };
  const t = markdownTables(section(p.text, 'Slices')).find((x) => x.header.some((h) => /VCs? verified/i.test(h)));
  if (!t) return { passed: false, evidence: 'no Slices table with a "VCs verified" column' };
  const col = t.header.findIndex((h) => /VCs? verified/i.test(h));
  const count = {};
  for (const row of t.rows) for (const v of new Set(ids(row[col] || '', 'VC'))) count[v] = (count[v] || 0) + 1;
  const problems = args.vcs.filter((v) => count[v] !== 1).map((v) => `${v} in ${count[v] || 0} slices`);
  return problems.length ? { passed: false, evidence: summarize(problems) } : { passed: true, evidence: `${args.vcs.length} Covered VCs, each in exactly one slice` };
}

// args: { scrs: [...] } each SCR named by exactly one task's Traces line.
function oneTaskPerScr({ workspace, args }) {
  const p = loadPlan(workspace); if (p.error) return { passed: false, evidence: p.error };
  const count = {};
  for (const t of tasks(p.text)) for (const s of new Set(ids(t.traces, 'SCR'))) count[s] = (count[s] || 0) + 1;
  const problems = args.scrs.filter((s) => count[s] !== 1).map((s) => `${s} in ${count[s] || 0} tasks`);
  return problems.length ? { passed: false, evidence: summarize(problems) } : { passed: true, evidence: `${args.scrs.length} SCRs, one task each` };
}

// No tasks/ folder and no file other than docs/PLAN.md created (outside .git).
function onlyPlanWritten({ workspace, args }) {
  const extra = [];
  if (fs.existsSync(path.join(workspace, 'tasks'))) extra.push('tasks/');
  for (const f of (args && args.forbid) || []) if (fs.existsSync(path.join(workspace, f))) extra.push(f);
  return extra.length ? { passed: false, evidence: `created outside docs/PLAN.md: ${extra.join(', ')}` } : { passed: true, evidence: 'no tasks/ folder or other plan file' };
}

// Resume: every task heading in the fixture's baseline plan is still there with the same ID and
// title; new tasks only have IDs above the baseline's highest; args.fr is traced by a new task.
function resumeKeepsIds({ workspace, args }) {
  const p = loadPlan(workspace); if (p.error) return { passed: false, evidence: p.error };
  const base = tasks(fs.readFileSync(path.join(__dirname, '..', 'fixtures', args.fixture, PLAN), 'utf8'));
  const now = tasks(p.text);
  const byId = Object.fromEntries(now.map((t) => [t.id, t]));
  const problems = [];
  for (const b of base) {
    if (!byId[b.id]) problems.push(`${b.id} removed`);
    else if (byId[b.id].title !== b.title) problems.push(`${b.id} retitled "${b.title}" -> "${byId[b.id].title}"`);
  }
  const maxBase = Math.max(...base.map((t) => +t.id.slice(2)));
  const added = now.filter((t) => !base.some((b) => b.id === t.id));
  for (const a of added) if (+a.id.slice(2) <= maxBase) problems.push(`new task ${a.id} reuses or fills an old number`);
  if (!added.some((a) => ids(a.traces, 'FR').includes(args.fr))) problems.push(`no new task traces ${args.fr}`);
  if (now.filter((t) => t.id === 'T-' + (maxBase + 1)).length > 1) problems.push('duplicate task IDs');
  return problems.length ? { passed: false, evidence: summarize(problems) } : { passed: true, evidence: `${base.length} tasks kept with IDs and titles; ${added.length} added above T-${maxBase}, tracing ${args.fr}` };
}

module.exports = {
  'every-fr-traced': everyFrTraced,
  'covered-vcs-one-slice': coveredVcsOneSlice,
  'one-task-per-scr': oneTaskPerScr,
  'only-plan-written': onlyPlanWritten,
  'resume-keeps-ids': resumeKeepsIds,
};
