# offline-sync: spec

- Module: offline-sync
- Prefix: OFS
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Purpose
Local outbox, sync status and conflict-safe sync.

## Requirements
The screens deliver these requirements (shown through the app). Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| DLV-004 | The rider app works offline: actions are queued, synced later, idempotent, and the screen shows what is synced. | M | Y | Confirmed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

| Rule | Setting key | Default |
|---|---|---|
| BR-024: Offline actions are accepted when they reach the server in order and with their original timestamps, however late. | `delivery.offline_max_hours` | 12 |

## Acceptance criteria
One per Must requirement the screen delivers. Detailed cases are in `test-cases.md`.

- [ ] DLV-004: The rider app works offline: actions are queued, synced later, idempotent, and the screen shows what is synced.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-025 (P3): Which IT parks and basements have no network, and for how long?
