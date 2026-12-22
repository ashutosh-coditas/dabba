# payments: plan

- Module: payments
- Prefix: PAY
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Gateway port and fake adapter
2. Advance payment with idempotency
3. Webhook verify and dedupe
4. Wallet credit and refunds

Development phase: D6 (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies
platform, ledger

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Duplicate or out-of-order webhooks | See spec | Event id uniqueness and ledger idempotency |

## Out of scope
Requirements marked `later` or Won't in `tasks.md`.
