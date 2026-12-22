# delivery: test cases

- Module: delivery
- Prefix: DLV
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| DLV-TC001 | Verify: Riders get a route with pickups from several kitchens and drops, finishing before lunch. | DLV-001 | unit | todo |
| DLV-TC002 | Verify: Deliveries are batched by area or office (simple clustering, no route optimiser). | DLV-002 | unit | todo |
| DLV-TC003 | Verify: Riders record pickup and delivery with timestamps and proof (photo, OTP or handover confirmation). | DLV-003 | unit | todo |
| DLV-TC004 | Verify: The rider app works offline: actions are queued, synced later, idempotent, and the screen shows what is synced. | DLV-004 | e2e | todo |
| DLV-TC005 | Verify: Offices that block riders at reception are supported: handover point and contact are recorded. | DLV-005 | unit | todo |
| DLV-TC006 | Verify: Steel boxes are tracked: issued, returned, lost; deposit or loss fee applies. | DLV-006 | unit | todo |
| DLV-TC007 | Verify: The delivery window is a setting. | DLV-007 | unit | todo |
| DLV-TC008 | Verify: A failed delivery records a reason (customer unavailable, no access, cook late, other). | DLV-008 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
