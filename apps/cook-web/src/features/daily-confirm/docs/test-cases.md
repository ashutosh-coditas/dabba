# daily-confirm: test cases

- Module: daily-confirm
- Prefix: DCF
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| DCF-TC001 | Verify: Cooks must confirm today's cooking by a set time; unconfirmed cooks appear on the board. | OPS-005 | e2e | todo |
| DCF-TC002 | Verify: A cook can mark a day unavailable (sick, gas finished, festival), which triggers replacement. | CAT-005 | e2e | todo |
| DCF-TC003 | Verify: Each order keeps a snapshot of diet and allergens at lock time. | ORD-006 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
