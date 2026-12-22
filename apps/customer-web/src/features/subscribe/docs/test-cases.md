# subscribe: test cases

- Module: subscribe
- Prefix: SBC
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| SBC-TC001 | Verify: A customer subscribes monthly to a cook's plan and pays in advance. | SUB-001 | e2e | todo |
| SBC-TC002 | Verify: Customers find cooks that serve their delivery area. | CAT-004 | e2e | todo |
| SBC-TC003 | Verify: Customers manage delivery addresses (home, office) with a handover note. | CUS-001 | e2e | todo |
| SBC-TC004 | Verify: Customers set diet (veg, Jain, no onion or garlic) and allergens (for example peanut). | CUS-002 | e2e | todo |
| SBC-TC005 | Verify: Collect the monthly advance through a payment gateway (UPI first). Local mode uses a fake provider. | PAY-001 | e2e | todo |
| SBC-TC006 | Verify: When a cook is full, new subscribers go to a waitlist or another cook. | ORD-005 | e2e | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
