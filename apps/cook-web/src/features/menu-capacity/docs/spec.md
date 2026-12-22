# menu-capacity: spec

- Module: menu-capacity
- Prefix: MNC
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Weekly menu, daily capacity and prices.

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| CAT-001 | A cook publishes a weekly menu: dishes with diet tags and allergens. | M | Y | Confirmed |
| CAT-002 | A cook sets her daily meal capacity. The platform never assigns more than that. | M | Y | Confirmed |
| CAT-003 | A cook sets her own prices. The platform does not control them. | M | Y | Confirmed |
| CAT-006 | Menu publishing deadline and rules for changing a published menu. | S | N | Open |
| CAT-007 | A price change applies from the next billing cycle, not to meals already paid for. | S | N | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-011: A cook sets her own daily capacity, up to a platform maximum. The system never assigns above it. | `cook.capacity_max` | 40 |
| BR-016: Price changes apply from the next billing cycle. | `cook.price_change_effective` | next cycle |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- [ ] CAT-001: A cook publishes a weekly menu: dishes with diet tags and allergens.
- [ ] CAT-002: A cook sets her daily meal capacity. The platform never assigns more than that.
- [ ] CAT-003: A cook sets her own prices. The platform does not control them.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-001 (P1): What is the real launch target: 15 cooks or 50, and 2,000 subscribers? (2,000 over 15 cooks is about 133 meals per cook per day.)
- Q-014 (P2): When must a cook publish the weekly menu, and can she change it after publishing?
- Q-015 (P1): What is the cook's maximum daily capacity, and how is it verified?
- Q-027 (P2): What is the typical price range of a meal?
