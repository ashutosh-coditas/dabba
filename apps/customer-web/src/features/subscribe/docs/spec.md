# subscribe: spec

- Module: subscribe
- Prefix: SBC
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Find a cook for your area and diet, subscribe and pay the month in advance.

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| SUB-001 | A customer subscribes monthly to a cook's plan and pays in advance. | M | Y | Confirmed |
| CAT-004 | Customers find cooks that serve their delivery area. | M | Y | Confirmed |
| CUS-001 | Customers manage delivery addresses (home, office) with a handover note. | M | Y | Confirmed |
| CUS-002 | Customers set diet (veg, Jain, no onion or garlic) and allergens (for example peanut). | M | Y | Confirmed |
| PAY-001 | Collect the monthly advance through a payment gateway (UPI first). Local mode uses a fake provider. | M | Y | Assumed |
| ORD-005 | When a cook is full, new subscribers go to a waitlist or another cook. | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-012: Capacity is checked and reserved in one atomic step. When full, a new subscriber is offered another cook or a waitlist. | `cook.waitlist_enabled` | true |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- [ ] SUB-001: A customer subscribes monthly to a cook's plan and pays in advance.
- [ ] CAT-004: Customers find cooks that serve their delivery area.
- [ ] CUS-001: Customers manage delivery addresses (home, office) with a handover note.
- [ ] CUS-002: Customers set diet (veg, Jain, no onion or garlic) and allergens (for example peanut).
- [ ] PAY-001: Collect the monthly advance through a payment gateway (UPI first). Local mode uses a fake provider.
- [ ] ORD-005: When a cook is full, new subscribers go to a waitlist or another cook.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-002 (P1): Which cities, areas and launch date? Is there a hard deadline?
- Q-011 (P1): Are allergies a hard block or a warning shown to the customer?
- Q-022 (P2): Which offices block riders at reception, and how should handover work (contact person, locker, OTP)?
- Q-028 (P1): How do advance payments flow: which bank or nodal account, which payment gateway, and which payment methods (UPI, cards, autopay)?
