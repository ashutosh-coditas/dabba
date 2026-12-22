# route-and-deliver: test cases

- Module: route-and-deliver
- Prefix: RTD
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| RTD-TC001 | Verify: Riders get a route with pickups from several kitchens and drops, finishing before lunch. | DLV-001 | e2e | todo |
| RTD-TC002 | Verify: Deliveries are batched by area or office (simple clustering, no route optimiser). | DLV-002 | e2e | todo |
| RTD-TC003 | Verify: Riders record pickup and delivery with timestamps and proof (photo, OTP or handover confirmation). | DLV-003 | e2e | todo |
| RTD-TC004 | Verify: Offices that block riders at reception are supported: handover point and contact are recorded. | DLV-005 | e2e | todo |
| RTD-TC005 | Verify: A failed delivery records a reason (customer unavailable, no access, cook late, other). | DLV-008 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
