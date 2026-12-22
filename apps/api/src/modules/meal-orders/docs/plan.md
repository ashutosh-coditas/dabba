# meal-orders: plan

- Module: meal-orders
- Prefix: ORD
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Daily order generation
2. Daily lock job and state machine
3. Atomic capacity reservation
4. Waitlist when full

Development phase: D6 (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies
platform, subscriptions, catalog, customers, ledger

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Capacity overshoot under concurrency | See spec | Conditional update plus CHECK and a concurrency test |

## Out of scope
Requirements marked `later` or Won't in `tasks.md`.
