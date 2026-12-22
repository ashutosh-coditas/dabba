# catalog: spec

- Module: catalog
- Prefix: CAT
- Status: in progress (CAT-001 to 004 built in D6.2b; CAT-005 and 009 in D7)
- Owner:
- Last updated: 2026-12-22

## Purpose
Cooks, kitchens, menus, prices and daily capacity, plus cook unavailability and backup-cook enrolment.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| CAT-001 | A cook publishes a weekly menu: dishes with diet tags and allergens. | M | Y | Built |
| CAT-002 | A cook sets her daily meal capacity. The platform never assigns more than that. | M | Y | Built |
| CAT-003 | A cook sets her own prices. The platform does not control them. | M | Y | Built |
| CAT-004 | Customers find cooks that serve their delivery area. | M | Y | Built |
| CAT-005 | A cook can mark a day unavailable (sick, gas finished, festival), which triggers replacement. | M | Y | Confirmed |
| CAT-006 | Menu publishing deadline and rules for changing a published menu. | S | N | Open |
| CAT-007 | A price change applies from the next billing cycle, not to meals already paid for. | S | N | Assumed |
| CAT-008 | Cook onboarding with KYC and FSSAI fields; status pending, active or suspended. | S | N | Assumed |
| CAT-009 | Ops can enrol a cook as a backup cook (used for replacement). | M | Y | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-011: A cook sets her own daily capacity, up to a platform maximum. The system never assigns above it. | `cook.capacity_max` | 40 |
| BR-014: A cook who is unavailable must say so by a set time to avoid a penalty. | `cook.unavailable_notice_by` | 08:00 |
| BR-015: A cook cancelling after the notice time is penalised. | `cook.late_cancel_penalty_paise` | 5000 |
| BR-016: Price changes apply from the next billing cycle. | `cook.price_change_effective` | next cycle |
| BR-018: Candidates are tried in this order: enrolled backup cooks, then other nearby cooks. | `assignment.replacement_order` | backup, then nearby |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [x] CAT-001: A cook publishes a weekly menu: dishes with diet tags and allergens.
- [x] CAT-002: A cook sets her daily meal capacity. The platform never assigns more than that.
- [x] CAT-003: A cook sets her own prices. The platform does not control them.
- [x] CAT-004: Customers find cooks that serve their delivery area.
- [ ] CAT-005: A cook can mark a day unavailable (sick, gas finished, festival), which triggers replacement.
- [ ] CAT-009: Ops can enrol a cook as a backup cook (used for replacement).

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-001 (P1): What is the real launch target: 15 cooks or 50, and 2,000 subscribers? (2,000 over 15 cooks is about 133 meals per cook per day.)
- Q-002 (P1): Which cities, areas and launch date? Is there a hard deadline?
- Q-014 (P2): When must a cook publish the weekly menu, and can she change it after publishing? (Until answered, a published menu is frozen and there is no publishing deadline.)
- Q-015 (P1): What is the cook's maximum daily capacity, and how is it verified?
- Q-016 (P2): Is there a penalty when a cook cancels late, and how much?
- Q-017 (P1): Do we keep a pool of backup cooks? How many, and are they paid to be on standby?
- Q-018 (P2): How are cooks onboarded and verified (KYC, FSSAI, kitchen visit)?
- Q-027 (P2): What is the typical price range of a meal?
- Q-039 (P1): FSSAI licensing: who is the food business operator, the platform or each cook?
