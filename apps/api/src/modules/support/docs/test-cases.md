# support: test cases

- Module: support
- Prefix: SUP
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| SUP-TC001 | Verify: Complaints are logged with a category and linked to a meal order. | SUP-001 | unit | todo |
| SUP-TC002 | Verify: Refunds and credits above a threshold need approval. | SUP-002 | unit | todo |
| SUP-TC003 | Verify: Ops can view the app as a customer, with every use audited. | SUP-003 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
