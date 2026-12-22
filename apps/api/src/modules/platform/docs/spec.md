# platform: spec

- Module: platform
- Prefix: PLT
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Shared foundations: injectable clock, settings store, idempotency, audit log, holiday calendar, seed generator, feature flags.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| PLT-001 | An injectable clock; the demo clock can be moved to any time. | M | Y | Assumed |
| PLT-002 | A settings store holds every business value, with change history. | M | Y | Assumed |
| PLT-003 | A reusable idempotency helper for commands and webhooks. | M | Y | Assumed |
| PLT-004 | An audit log for privileged and manual actions. | M | Y | Assumed |
| PLT-005 | A holiday and working-day calendar. | M | Y | Assumed |
| PLT-006 | A seed and simulation generator (cooks, customers, a month of history). | M | Y | Assumed |
| PLT-007 | Feature flags for unfinished work. | C | N | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-002: Deliveries run on working days only. Holidays come from the holiday calendar. | `calendar.working_days` | Monday to Friday |
| BR-045: Manual overrides need a reason and are written to the audit log. | (fixed rule) | n/a |
| BR-052: The demo clock can set any time, but only in non-production environments. | `clock.mode` | real |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] PLT-001: An injectable clock; the demo clock can be moved to any time.
- [ ] PLT-002: A settings store holds every business value, with change history.
- [ ] PLT-003: A reusable idempotency helper for commands and webhooks.
- [ ] PLT-004: An audit log for privileged and manual actions.
- [ ] PLT-005: A holiday and working-day calendar.
- [ ] PLT-006: A seed and simulation generator (cooks, customers, a month of history).

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-005 (P3): Is there data from the pilot (WhatsApp groups, spreadsheets) to import?
