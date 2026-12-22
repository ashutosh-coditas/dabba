# delivery: plan

- Module: delivery
- Prefix: DLV
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Routes and stops, simple batching
2. Pickup and delivery with proof
3. Offline outbox sync endpoint (idempotent, ordered)
4. Steel-box tracking

Development phase: D7 (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies
platform, meal-orders, catalog

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Offline actions arriving out of order or twice | See spec | Client action id, sequence, idempotent apply |

## Out of scope
Requirements marked `later` or Won't in `tasks.md`.
