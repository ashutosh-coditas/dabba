# ADR-0001: Modular monolith

- Status: accepted
- Date: 2026-12-22

## Context
The system must handle about 2,000 meal orders a day with a small team. The hard problems are correctness and reliability, not scale. Several parts (ledger, orders, capacity) must change together in one transaction.

## Decision
Build one deployable backend (NestJS) with strict module boundaries: each module has a public `index.ts`, other modules import only `@modules/<name>`, and lint blocks deep imports. Modules talk through function calls and events inside one process and one database.

## Consequences
- Transactions can span modules where needed (for example reserving capacity and posting a ledger entry).
- One thing to deploy, debug and run locally.
- Boundaries stay clean, so a module can be extracted later if it ever needs to scale alone.
- Rejected: microservices (distributed transactions and operations cost with no benefit at this size).
