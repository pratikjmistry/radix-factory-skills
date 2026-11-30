# Product Requirements Document

**Title:** QBR mini
**Status:** Approved

## 6. Functional Requirements
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-2 | The tool shows each Customer account's due date | Must |
| FR-3 | The account manager schedules a QBR for one of their accounts; only one scheduled QBR per account at a time | Must |

## 7. Business Acceptance Criteria
| ID | FR | Criterion |
|----|----|-----------|
| BAC-2 | FR-2 | For an account whose last QBR was held on 2026-01-10, the due date shown is 2026-04-10 for Tier 1, 2026-07-09 for Tier 2 and 2027-01-10 for Tier 3. |
| BAC-3 | FR-3 | When the account manager schedules a QBR for a future date, the account shows that QBR as scheduled with its date. |
| BAC-4 | FR-3 | When an account already has a scheduled QBR that has not been recorded, scheduling another is refused with a message telling the account manager to reschedule the existing one. |

## 9. Non-Functional Requirements
- **Email timing:** day-based emails arrive by 09:00 on the relevant day in the recipient's time zone.
