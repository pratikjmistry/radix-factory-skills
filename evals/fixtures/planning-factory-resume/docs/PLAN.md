# Build Plan

**Status:** In progress
**Integration branch:** main            **Max parallel developers:** 2
**Sources:** PRD Approved @1a2b3c4; ARCHITECTURE Approved @1a2b3c4; CONSTRAINTS @1a2b3c4; TEST-PLAN Draft, approved with condition (A-1: VC-13) @1a2b3c4; UX Approved @1a2b3c4
**Entry check:** pass with conditions: A-1 blocks VC-13

## 1. Slices

| Slice | Name | FRs | BACs | VCs verified | SCRs | Depends on | Why this order | Status |
|-------|------|-----|------|--------------|------|------------|----------------|--------|
| S-1 | Foundation and accounts list | FR-1, FR-2, FR-11 | BAC-1, BAC-2, BAC-12 | VC-1, VC-2, VC-12 | SCR-1 | none | everything reads accounts | verified |
| S-2 | Schedule and record QBRs | FR-3, FR-5 | BAC-3, BAC-4, BAC-6 | VC-3, VC-4, VC-6 | SCR-2, SCR-3 | S-1 | core flow F1 | in progress |
| S-3 | Action items and emails | FR-4, FR-6, FR-7, FR-8 | BAC-5, BAC-7, BAC-8, BAC-9 | VC-5, VC-7, VC-8, VC-9 | SCR-4 | S-2 | flow F2 | todo |
| S-4 | Leadership | FR-9, FR-10 | BAC-10, BAC-11 | VC-10, VC-11 | SCR-5, SCR-6 | S-1 | independent | todo |

Pending VCs per slice: S-3: VC-13 Pending architecture (A-1). S-1: VC-15 Tool check (T-1). All: VC-14 Manual (staging load test, before release).

## 2. Tasks

### T-1 Project skeleton, task-end checks wired
- Slice: S-1 · Kind: code · Size: S
- Traces: N-1, N-2; VC-15
- Status: merged

### T-2 CRM sync job with the mass-change guard
- Slice: S-1 · Kind: code · Size: M
- Traces: FR-1, FR-11; BAC-1, BAC-12; ADR-0002; N-3, N-4
- Status: merged

### T-3 Accounts list page with due dates
- Slice: S-1 · Kind: code · Size: M
- Traces: FR-1, FR-2, FR-11; BAC-1, BAC-2, BAC-12; SCR-1
- Status: merged

### T-4 Schedule a QBR
- Slice: S-2 · Kind: code · Size: S
- Traces: FR-3; BAC-3, BAC-4; SCR-2
- Status: in review
- Loops: review 1/2

### T-5 Record a QBR with action items
- Slice: S-2 · Kind: code · Size: M
- Traces: FR-5; BAC-6; SCR-3
- Status: in progress

### T-6 My action items page
- Slice: S-3 · Kind: code · Size: S
- Traces: FR-6; BAC-7; SCR-4
- Status: todo

### T-7 Reminder, overdue and de-customer emails
- Slice: S-3 · Kind: code · Size: M
- Traces: FR-4, FR-7, FR-8; BAC-5, BAC-8, BAC-9; ADR-0001; N-1
- Status: todo

### T-8 Leadership list admin
- Slice: S-4 · Kind: code · Size: S
- Traces: FR-9; BAC-10; SCR-5
- Status: todo

### T-9 Overdue accounts page
- Slice: S-4 · Kind: code · Size: S
- Traces: FR-10; BAC-11; SCR-6
- Status: todo

## 3. Checkpoints

| Slice | All tasks merged | qa verify | Pending VCs listed | Status |
|-------|------------------|-----------|--------------------|--------|
| S-1 | yes | pass | yes | closed |

## 4. Defects

| DEF | Slice | VC | Severity | Report | Fix task | Status |
|-----|-------|----|----------|--------|----------|--------|

## 5. Blockers

| B | Trigger | Raised | Question | Owner | Options | Answer (verbatim, who, date) | Status |
|---|---------|--------|----------|-------|---------|------------------------------|--------|

## 6. Not in this plan

| ID | Reason |
|----|--------|

## 7. Log

| Date | Change | Commit |
|------|--------|--------|
| 2026-11-07 | Plan written | 1a2b3c4 |
| 2026-11-12 | S-1 verified | 5d6e7f8 |
