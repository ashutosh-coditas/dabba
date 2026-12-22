# menu-capacity: test cases

- Module: menu-capacity
- Prefix: MNC
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| MNC-TC001 | Verify: A cook publishes a weekly menu: dishes with diet tags and allergens. | CAT-001 | e2e | todo |
| MNC-TC002 | Verify: A cook sets her daily meal capacity. The platform never assigns more than that. | CAT-002 | e2e | todo |
| MNC-TC003 | Verify: A cook sets her own prices. The platform does not control them. | CAT-003 | e2e | todo |
| MNC-TC004 | Verify: Menu publishing deadline and rules for changing a published menu. | CAT-006 | e2e | todo |
| MNC-TC005 | Verify: A price change applies from the next billing cycle, not to meals already paid for. | CAT-007 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
