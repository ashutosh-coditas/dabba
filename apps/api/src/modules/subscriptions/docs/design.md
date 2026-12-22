# subscriptions: design

- Module: subscriptions
- Prefix: SUB
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Responsibilities and boundaries
Owns plans, subscriptions, skips, pauses and redirects, and the rules on what a customer may change and when.

## Rules in code and settings
The cutoff comes from settings (`order.cutoff_hours_before_window`) and is evaluated in Asia/Kolkata with the injected clock. A change before the cutoff succeeds and credits the wallet through the ledger; after the cutoff it follows BR-006 to BR-008.

## Data model
See `docs/architecture/data-model.md`: `plan`, `subscription`, `subscription_member`, `skip`, `redirect`.

## Failure modes
Two simultaneous skips for the same day collapse to one (unique key); the credit is posted once (idempotency key from subscription, member and date).

## Security and privacy notes
Only the subscription owner can pause or cancel; members can skip their own meal (SUB-009).
