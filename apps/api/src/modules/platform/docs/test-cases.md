# platform: test cases

- Module: platform
- Prefix: PLT
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status | Where |
|---|---|---|---|---|---|
| PLT-TC001 | The business date flips exactly at IST midnight (18:30 UTC), one second before and after | PLT-001 | unit | automated | `tests/business-time.test.ts` |
| PLT-TC002 | An IST wall-clock time converts to the right UTC instant, including times before 05:30 | PLT-001 | unit | automated | `tests/business-time.test.ts` |
| PLT-TC003 | The demo clock keeps ticking from a chosen time, can freeze, advance and reset | PLT-001 | unit | automated | `tests/demo-clock.test.ts` |
| PLT-TC004 | Clock endpoints are blocked (403 `demo_clock_disabled`) unless the demo clock is enabled; the demo flag is refused in production | PLT-001 | integration | automated | `test/app.e2e.test.ts`, `shared/config/env.test.ts` |
| PLT-TC005 | A setting returns its default until a value is recorded, then the recorded value | PLT-002 | integration | automated | `tests/settings.int.test.ts` |
| PLT-TC006 | The value in force depends on the effective date (history), and future changes do not apply early | PLT-002 | integration | automated | `tests/settings.int.test.ts` |
| PLT-TC007 | A change needs a reason, passes validation, writes an audit entry, and conflicts are rejected | PLT-002 | integration | automated | `tests/settings.int.test.ts` |
| PLT-TC008 | Settings history cannot be edited or deleted | PLT-002 | integration | automated | `tests/settings.int.test.ts` |
| PLT-TC009 | The same idempotency key runs the operation once and replays the stored result | PLT-003 | integration | automated | `tests/idempotency.int.test.ts` |
| PLT-TC010 | Three simultaneous retries run the operation once; the others get `idempotency_in_progress` | PLT-003 | integration | automated | `tests/idempotency.int.test.ts` |
| PLT-TC011 | The same key with a different payload is rejected; a failed operation can be retried; stale in-progress records are taken over | PLT-003 | integration | automated | `tests/idempotency.int.test.ts` |
| PLT-TC012 | Audit entries record who, what and why, are append-only and roll back with the transaction | PLT-004 | integration | automated | `tests/audit.int.test.ts` |
| PLT-TC013 | Monday to Friday are working days; holidays and weekends are not; next working day skips both | PLT-005 | integration | automated | `tests/calendar.int.test.ts` |
| PLT-TC014 | The working-days setting changes the calendar | PLT-005 | integration | automated | `tests/calendar.int.test.ts` |
| PLT-TC015 | Health reports database and Redis; errors use the standard shape with a request id | PLT-001 | integration | automated | `test/app.e2e.test.ts` |
| PLT-TC016 | A seed run creates a coherent month of history and is repeatable | PLT-006 | integration | todo | D9 |
| PLT-TC017 | A disabled feature flag hides unfinished behaviour | PLT-007 | unit | todo | later |

## Time-travel cases
Boundary cases use the fake clock from `@dabba/testing` (`FakeClock`).

## Failure and concurrency cases
Covered above for idempotency (concurrent retries, failed operation, stale record).
