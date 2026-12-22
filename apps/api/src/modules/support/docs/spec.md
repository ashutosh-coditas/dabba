# support: spec

- Module: support
- Prefix: SUP
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Complaints linked to meal orders, refund approvals and audited view-as-customer. Mostly after the demo.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| SUP-001 | Complaints are logged with a category and linked to a meal order. | S | N | Assumed |
| SUP-002 | Refunds and credits above a threshold need approval. | S | N | Assumed |
| SUP-003 | Ops can view the app as a customer, with every use audited. | C | N | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-046: Refunds or credits above a threshold need a second approver. | `support.approval_threshold_paise` | 50000 |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- None marked Must.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-035 (P3): Above what amount should a refund need a second approval?
