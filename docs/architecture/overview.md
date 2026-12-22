# Architecture overview

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

## Sizing
At the target of 50 cooks and 2,000 subscribers there are about 2,000 meal orders a day, concentrated in a short window around lunch. The hard problems are correctness (money, capacity, cutoffs) and reliability (offline, replacement), not throughput. So: a **modular monolith** on one PostgreSQL database (ADR-0001).

## Context
```mermaid
flowchart LR
  C[Customer PWA] --> API
  K[Cook PWA] --> API
  R[Rider PWA, offline-first] --> API
  O[Ops and finance console] --> API
  subgraph Dabba
    API[API: NestJS modular monolith]
    API --> PG[(PostgreSQL)]
    API --> RD[(Redis: queues and cache)]
  end
  API -. port .-> PAY[Payment gateway]
  API -. port .-> MSG[WhatsApp, SMS, push]
  API -. port .-> MAP[Maps]
```
Dotted lines are ports with a fake adapter in local mode (ADR-0005).

## Containers (all run locally)
| Container | Tech | Port |
|---|---|---|
| customer-web, cook-web, rider-web, ops-console | Next.js PWAs (React, TypeScript) | 3000 to 3003 |
| api | NestJS, REST with OpenAPI | 4000 |
| PostgreSQL 16 | native, with Docker optional | 5432 (5433 in Docker) |
| Redis | native, with Docker optional | 6379 |

## Backend modules and allowed dependencies
A module may use only the modules listed, and only through their public `index.ts` (`@modules/<name>`). The lint rule blocks deep imports. Dependencies point towards `platform` and never in a circle; cross-module reactions use events.

| Module | May depend on |
|---|---|
| platform | none |
| identity | platform |
| customers | platform, identity |
| catalog | platform, identity |
| ledger | platform |
| payments | platform, ledger |
| subscriptions | platform, catalog, customers, ledger |
| meal-orders | platform, subscriptions, catalog, customers, ledger |
| assignment | platform, meal-orders, catalog, customers |
| delivery | platform, meal-orders, catalog |
| compensation | platform, meal-orders, delivery, ledger |
| payouts | platform, ledger, catalog |
| notifications | platform, identity |
| ops | platform and read access to others through queries |
| support | platform, meal-orders, compensation |
| growth | platform, customers, payments |

## Scheduled and background work (BullMQ on Redis)
| Job | When | Does |
|---|---|---|
| Order generation | daily, after the previous lock | Creates tomorrow's meal orders from subscriptions, skips, pauses and holidays |
| Daily lock | at the cutoff | Locks orders, snapshots diet and allergens, reserves capacity |
| Cook confirmation check | at the confirm time | Flags unconfirmed cooks to the ops board |
| Replacement search | when a cook is unavailable | Finds replacements, notifies customers |
| At-risk detector | every few minutes in the lunch window | Raises exceptions for late pickup or delivery |
| Weekly payout | on the payout day | Computes statements and posts payouts |
| Reconciliation snapshot | daily | Checks the ledger invariants and stores the result |

All jobs use the injectable clock and are idempotent, so re-running is safe.

## Cross-cutting
- **Settings:** business values come from the settings store with change history (ADR-0006).
- **Clock:** one injectable clock; UTC storage, Asia/Kolkata business rules (ADR-0007).
- **Idempotency:** commands and webhooks carry keys; a repeat is a no-op.
- **Audit:** privileged and manual actions are logged with who, when and why.
- **Errors:** one JSON error shape: `{ "error": { "code", "message", "details", "requestId" } }`.
- **Config:** environment variables validated at startup; the app refuses to start on bad config.
- **Auth:** phone OTP for customers, cooks and riders; email and password for staff; role checks on every endpoint.
- **Observability:** structured logs with a request id; `/health` checks the database and Redis.
- **API contract:** OpenAPI generated from the code and published as `@dabba/contracts` types.

## Runtime view of the lunch day
```mermaid
sequenceDiagram
  participant Job as Scheduler
  participant ORD as meal-orders
  participant ASN as assignment
  participant DLV as delivery
  participant LED as ledger
  Job->>ORD: lock orders at cutoff
  ORD->>ASN: orders needing a cook
  ASN-->>ORD: confirmed or replaced
  DLV->>ORD: pickup and delivery events (may arrive late, in order)
  ORD->>LED: post revenue and payables per delivered meal
```

## Out of scope here
Production hosting, scaling beyond one database, and real providers. See ADR-0008 and `infra/`.
