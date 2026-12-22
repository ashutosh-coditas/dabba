# Demo scope

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

## Purpose
An internal Coditas review first, then the client. In ten minutes it should show that the lunch promise holds on a normal day and on a bad one, and that the books balance.

## Scenario (about ten minutes)
| # | Step | Shows | Journey | Key requirements |
|---|---|---|---|---|
| 1 | A cook publishes her menu and capacity | Cook setup | J3 | CAT-001, CAT-002 |
| 2 | A customer subscribes with diet and allergy settings, and pays (fake gateway) | Prepaid model, allergy safety | J1 | SUB-001, CUS-002, PAY-001 |
| 3 | The customer skips a meal before the cutoff and sees the credit | Pay only for what you get | J2 | SUB-002, SUB-006 |
| 4 | The demo clock moves to the cutoff; orders lock and capacity holds | The daily lock and the capacity limit | | ORD-002, ORD-004 |
| 5 | A cook cancels; the system replaces her and tells the customer | The guarantee on a bad day | J4 | ASN-002, NTF-003 |
| 6 | A rider delivers in a dead zone, offline, and then syncs | Offline-first | J5 | DLV-004 |
| 7 | A late delivery triggers compensation with fault attribution | Fairness and who pays | J6 | CMP-001 to CMP-003 |
| 8 | Ops sees the exceptions board; finance sees a balanced ledger and the reconciliation | Control and trust | J7, J9 | OPS-001, LED-005 |

Also shown briefly: the weekly payout (J8, POT-001) by moving the demo clock to payout day.

## In scope
- All 68 requirements flagged `Y` in `register.md`.
- Four web apps (customer, cook, rider, ops and finance console) as PWAs, running locally.
- The demo clock, and a seed generator (cooks, customers, a month of history).
- Fake adapters for payments, OTP, WhatsApp, SMS, push and maps, with a dev inbox that shows every message sent.

## Out of scope for the demo
- Real payment gateway, WhatsApp, SMS and maps providers.
- Referrals, ratings-based ranking, the new-cook boost (ASN-005, ASN-006, GRW-002).
- Free-trial abuse checks and the review queue (GRW-001, GRW-003).
- Route optimisation. Batching is simple clustering.
- Native apps, Hindi translation (the keys and structure exist).
- Real customer or cook data. All data is generated.
- Production deployment. Artifacts are prepared but nothing runs in the cloud.

## What is mocked
| Real thing | In the demo |
|---|---|
| Payment gateway and webhooks | Fake provider that can succeed, fail and send duplicate webhooks |
| OTP via SMS | Fixed or visible code in the dev inbox |
| WhatsApp, SMS, push | Dev inbox that lists every message and its template key |
| Maps and distance | Straight-line distance between coordinates |
| The clock | Demo clock that anyone with the ops role can move (non-production only, BR-052) |

## Seed data (generated, no real people)
- About 15 cooks in 3 areas, 4 of them backup cooks, with varied diets and capacities.
- About 200 customers with subscriptions, some shared, some with allergies.
- Riders and routes for those areas.
- A month of history: deliveries, skips, a few cancellations, late deliveries and claims, one payout cycle.

## Success criteria
- The 8 steps run in order without manual database changes.
- The ledger balances at every step (zero variance), and a deliberate retry creates no duplicate.
- The offline step loses no actions.
- A cook's capacity is never exceeded, even with many bookings at once.
- Each step can be re-run from a clean reset with one command.

## Risks
| Risk | Mitigation |
|---|---|
| Placeholder rule values look like client decisions | Show them labelled as defaults, and list the open questions |
| The demo drifts into features not in the register | Keep this file and the register as the scope boundary |
| Time-driven steps are slow to show | The demo clock jumps to any time |
