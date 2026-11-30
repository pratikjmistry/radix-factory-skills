# Test Plan

**Title:** QBR Tracker — internal tool for client Quarterly Business Reviews
**Date:** 2026-11-21
**Status:** Draft
**Sources:** `docs/PRD.md` at Status Approved, 2026-10-27; `docs/ARCHITECTURE.md` at Status Approved, 2026-11-06; `CONSTRAINTS.md` present

### Approvals
| Role | Name | Date |
|------|------|------|
| Approver | Priya Castell, VP Sales | 2026-11-21 (re-approved with VC-16 for the FR-12 amendment), with condition: VC-13 pending A-1 |
| Delivery lead | Arjun Mehta | 2026-11-21 (re-approved with VC-16), with condition: VC-13 pending A-1 |

## 1. Verification Criteria

| VC | Verifies | Method | Status | Feature file |
|----|----------|--------|--------|--------------|
| VC-1 | BAC-1 | Scenario | Covered | accounts.feature |
| VC-2 | BAC-2 | Scenario | Covered | accounts.feature |
| VC-3 | BAC-3 | Scenario | Covered | schedule-qbr.feature |
| VC-4 | BAC-4 | Scenario | Covered | schedule-qbr.feature |
| VC-5 | BAC-5 | Scenario | Covered | reminders.feature |
| VC-6 | BAC-6 | Scenario | Covered | record-qbr.feature |
| VC-7 | BAC-7 | Scenario | Covered | action-items.feature |
| VC-8 | BAC-8 | Scenario | Covered | reminders.feature |
| VC-9 | BAC-9 | Scenario | Covered | reminders.feature |
| VC-10 | BAC-10 | Scenario | Covered | leadership.feature |
| VC-11 | BAC-11 | Scenario | Covered | leadership.feature |
| VC-12 | BAC-12 | Scenario | Covered | accounts.feature |
| VC-16 | BAC-13 | Scenario | Covered | export.feature |
| VC-13 | §9 Email timing | Scenario | Pending architecture (A-1: 09:00 vs 10:00) | reminders.feature |
| VC-14 | §9 Speed | Manual | Manual (load test on staging, before release) | — |
| VC-15 | N-1 | Tool check | Tool check (import-restriction lint, wired in the first build task) | — |

## 2. Open Questions
| # | Question | Owner | Blocking? |
|---|----------|-------|-----------|
| 1 | VC-13 waits on architecture A-1 | Priya Castell (architect) | VC-13 only |
