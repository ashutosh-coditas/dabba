# ledger: plan

- Module: ledger
- Prefix: LED
- Status: in progress
- Owner:
- Last updated: 2026-12-22

## Milestones

1. Accounts and posting API with idempotency (done, D6.1)
2. Balance check at commit and append-only rules (done, D6.1)
3. Property tests for invariants (done, D6.1)
4. Month-end reconciliation report (done, D6.1); CSV export (D8, with the finance screen)
5. Access control on the read endpoints (D6.2, with identity and roles)
6. External tie-out of the reconciliation to gateway records (D6.3, with payments)

Development phase: D6 (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies

platform

## Risks

| Risk                               | Impact   | Mitigation                                       |
| ---------------------------------- | -------- | ------------------------------------------------ |
| Subtle imbalance or rounding drift | See spec | Property tests and a deferred balance constraint |
| Late reversals confuse reports     | See spec | Reports based on entries, not edited balances    |

## Out of scope

Requirements marked `later` or Won't in `tasks.md`.
