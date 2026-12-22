# growth: spec

- Module: growth
- Prefix: GRW
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Free-trial limits, referral rewards and an abuse review queue. Deferred.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| GRW-001 | A free trial can be used once per person (de-duplicated by phone, device, address and payment instrument). | S | N | Confirmed |
| GRW-002 | A referral reward for bringing a friend. Design not decided. | C | N | Open |
| GRW-003 | Suspected trial or referral abuse goes to a review queue. | C | N | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-047: A free trial can be used once per person, matched by phone, device, address and payment instrument. | `trial.max_per_person` | 1 |
| BR-048: A free trial covers a set number of meals. | `trial.meals` | 1 |
| BR-049: A referral reward is not yet defined. | `referral.reward_paise` | none |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- None marked Must.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-012 (P2): Is the free trial one meal or several, and who bears the cost?
- Q-013 (P3): What is the referral reward, and who pays for it?
