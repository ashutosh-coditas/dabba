# assignment: test cases

- Module: assignment
- Prefix: ASN
- Status: draft
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| ASN-TC001 | Verify: Matching considers delivery area, diet and allergens, and cook capacity. | ASN-001 | unit | todo |
| ASN-TC002 | Verify: If a cook cannot cook, the system finds a replacement (capacity, diet, distance) and notifies the customer. | ASN-002 | unit | todo |
| ASN-TC003 | Verify: If no replacement exists, the fallback policy applies (alternate meal, credit or refund). | ASN-003 | unit | todo |
| ASN-TC004 | Verify: Ops can override any assignment manually, with a reason. | ASN-004 | unit | todo |
| ASN-TC005 | Verify: New cooks get a visibility boost so they are not starved of orders. | ASN-005 | unit | todo |
| ASN-TC006 | Verify: Ratings influence how many orders a cook receives. | ASN-006 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Add the specific cases here as they are designed.
