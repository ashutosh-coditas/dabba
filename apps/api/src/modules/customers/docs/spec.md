# customers: spec

- Module: customers
- Prefix: CUS
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Customer profiles, delivery addresses with handover notes, diet and allergen profiles, shared-subscription members.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| CUS-001 | Customers manage delivery addresses (home, office) with a handover note. | M | Y | Confirmed |
| CUS-002 | Customers set diet (veg, Jain, no onion or garlic) and allergens (for example peanut). | M | Y | Confirmed |
| CUS-003 | One subscription can have several members (flatmates, family) with one paying owner. | S | N | Confirmed |
| CUS-004 | Allergy and address data is sensitive: access is role-restricted and masked in ops views unless needed. | M | Y | Assumed |
| CUS-005 | Customers can export and delete their personal data. | C | N | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-050: Allergy and address data is visible only to roles that need it and is masked in lists. | (fixed rule) | n/a |
| BR-051: Personal data is kept only as long as needed. | `privacy.retention_months` | 24 |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] CUS-001: Customers manage delivery addresses (home, office) with a handover note.
- [ ] CUS-002: Customers set diet (veg, Jain, no onion or garlic) and allergens (for example peanut).
- [ ] CUS-004: Allergy and address data is sensitive: access is role-restricted and masked in ops views unless needed.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-010 (P2): Shared subscriptions: who pays, who can skip, and can members have different diets?
- Q-011 (P1): Are allergies a hard block or a warning shown to the customer?
- Q-022 (P2): Which offices block riders at reception, and how should handover work (contact person, locker, OTP)?
