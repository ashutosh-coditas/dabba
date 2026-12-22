# payouts: plan

- Module: payouts
- Prefix: POT
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Weekly statement calculation
2. Payout posting and fake transfer
3. Retry and failure alerts

Development phase: D6 (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies
platform, ledger, catalog

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Wrong period boundaries | See spec | Time-travel tests on Monday to Sunday |

## Out of scope
Requirements marked `later` or Won't in `tasks.md`.
