# growth: test cases

- Module: growth
- Prefix: GRW
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| GRW-TC001 | Verify: A free trial can be used once per person (de-duplicated by phone, device, address and payment instrument). | GRW-001 | unit | todo |
| GRW-TC002 | Verify: A referral reward for bringing a friend. Design not decided. | GRW-002 | unit | todo |
| GRW-TC003 | Verify: Suspected trial or referral abuse goes to a review queue. | GRW-003 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
