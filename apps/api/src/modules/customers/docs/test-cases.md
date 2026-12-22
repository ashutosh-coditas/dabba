# customers: test cases

- Module: customers
- Prefix: CUS
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| CUS-TC001 | Verify: Customers manage delivery addresses (home, office) with a handover note. | CUS-001 | unit | todo |
| CUS-TC002 | Verify: Customers set diet (veg, Jain, no onion or garlic) and allergens (for example peanut). | CUS-002 | unit | todo |
| CUS-TC003 | Verify: One subscription can have several members (flatmates, family) with one paying owner. | CUS-003 | unit | todo |
| CUS-TC004 | Verify: Allergy and address data is sensitive: access is role-restricted and masked in ops views unless needed. | CUS-004 | unit | todo |
| CUS-TC005 | Verify: Customers can export and delete their personal data. | CUS-005 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
