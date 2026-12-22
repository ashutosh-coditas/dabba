# reassign-meal: test cases

- Module: reassign-meal
- Prefix: RSM
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| RSM-TC001 | Verify: Ops can override any assignment manually, with a reason. | ASN-004 | e2e | todo |
| RSM-TC002 | Verify: If a cook cannot cook, the system finds a replacement (capacity, diet, distance) and notifies the customer. | ASN-002 | e2e | todo |
| RSM-TC003 | Verify: Manual overrides (reassign, refund, adjust) require a reason and are written to the audit log. | OPS-003 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
