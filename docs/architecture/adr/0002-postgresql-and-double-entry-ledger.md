# ADR-0002: PostgreSQL with an append-only double-entry ledger

- Status: accepted
- Date: 2026-12-22

## Context
Money is prepaid, split between customer, cook and platform, refunded and compensated. Finance needs every rupee to reconcile, and the pilot books were wrong.

## Decision
Use PostgreSQL 16. Store money as integer paise (`BIGINT`). Record every money movement in an append-only double-entry ledger: each entry has an idempotency key, debits equal credits (checked at commit), updates and deletes are blocked, and corrections are reversing entries. Capacity uses an atomic conditional update with a CHECK constraint.

## Consequences
- Strong guarantees from the database, not only from code.
- Reconciliation becomes a query and an invariant test.
- More careful design up front than a simple balance column.
- Rejected: floats or decimals in application code, mutable balance columns, document stores.
