# catalog: test cases

- Module: catalog
- Prefix: CAT
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| CAT-TC001 | Verify: A cook publishes a weekly menu: dishes with diet tags and allergens. | CAT-001 | unit | todo |
| CAT-TC002 | Verify: A cook sets her daily meal capacity. The platform never assigns more than that. | CAT-002 | unit | todo |
| CAT-TC003 | Verify: A cook sets her own prices. The platform does not control them. | CAT-003 | unit | todo |
| CAT-TC004 | Verify: Customers find cooks that serve their delivery area. | CAT-004 | unit | todo |
| CAT-TC005 | Verify: A cook can mark a day unavailable (sick, gas finished, festival), which triggers replacement. | CAT-005 | unit | todo |
| CAT-TC006 | Verify: Menu publishing deadline and rules for changing a published menu. | CAT-006 | unit | todo |
| CAT-TC007 | Verify: A price change applies from the next billing cycle, not to meals already paid for. | CAT-007 | unit | todo |
| CAT-TC008 | Verify: Cook onboarding with KYC and FSSAI fields; status pending, active or suspended. | CAT-008 | unit | todo |
| CAT-TC009 | Verify: Ops can enrol a cook as a backup cook (used for replacement). | CAT-009 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
