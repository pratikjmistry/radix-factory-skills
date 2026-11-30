# Architecture Document

**Title:** QBR mini
**Status:** Approved

## 3. Technology Stack
| Layer | Choice |
|---|---|
| Runtime | Node.js 22, no dependencies |
| API | node:http, started in-process with `startServer(0)` from `src/server.js` |

## 7. Testing Approach
- **Unit:** `tests/unit/`, node:test.
- **API (end-to-end for this slice):** `tests/api/*.test.js`, node:test with the built-in `fetch`, against `startServer(0)` started in the test and closed after it. Each test's name starts with its VC ID.
- Run everything with `npm test`.

## 9. Open Questions
| # | Question | Owner | Blocking? |
|---|----------|-------|-----------|
| A-1 | Reminder emails go out at 10:00 here but the PRD says by 09:00; which holds? | Architect | VC-3 only |
