# subscriptions: plan

- Module: subscriptions
- Prefix: SUB
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Plans and subscriptions
2. Skip and pause before cutoff with credit
3. Redirect and holiday calendar
4. Shared subscriptions (after demo)

Development phase: D6 (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies
platform, catalog, customers, ledger

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Cutoff boundary errors | See spec | Fake-clock tests at the boundary |
| Policy for late skips undecided | See spec | Settings with placeholders; open question Q-008 |

## Out of scope
Requirements marked `later` or Won't in `tasks.md`.
