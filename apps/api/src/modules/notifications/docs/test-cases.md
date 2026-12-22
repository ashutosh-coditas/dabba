# notifications: test cases

- Module: notifications
- Prefix: NTF
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| NTF-TC001 | Verify: Notifications go through a port with adapters: dev inbox (local), WhatsApp, SMS, push. | NTF-001 | unit | todo |
| NTF-TC002 | Verify: Messages use i18n templates. | NTF-002 | unit | todo |
| NTF-TC003 | Verify: Events notified: skip confirmed, cook cancelled and replaced, out for delivery, delivered, compensation issued. | NTF-003 | unit | todo |
| NTF-TC004 | Verify: Users can set notification preferences and quiet hours. | NTF-004 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
