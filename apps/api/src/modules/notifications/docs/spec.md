# notifications: spec

- Module: notifications
- Prefix: NTF
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
The notification port with a dev inbox now and WhatsApp, SMS and push later, using i18n templates.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| NTF-001 | Notifications go through a port with adapters: dev inbox (local), WhatsApp, SMS, push. | M | Y | Assumed |
| NTF-002 | Messages use i18n templates. | M | Y | Confirmed |
| NTF-003 | Events notified: skip confirmed, cook cancelled and replaced, out for delivery, delivered, compensation issued. | M | Y | Assumed |
| NTF-004 | Users can set notification preferences and quiet hours. | C | N | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-022: The customer is told as soon as a replacement is found or the fallback applies. | `notify.on_reassign` | true |

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [ ] NTF-001: Notifications go through a port with adapters: dev inbox (local), WhatsApp, SMS, push.
- [ ] NTF-002: Messages use i18n templates.
- [ ] NTF-003: Events notified: skip confirmed, cook cancelled and replaced, out for delivery, delivered, compensation issued.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-037 (P3): Which WhatsApp groups and workflows stay outside the product?
