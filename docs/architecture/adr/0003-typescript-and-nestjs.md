# ADR-0003: TypeScript end to end with NestJS

- Status: accepted
- Date: 2026-12-22

## Context
One language across backend and four web apps keeps the team small and shares types. The founder and client need a maintainable stack with a large hiring pool.

## Decision
Use TypeScript (strict, pinned to 6.0.x for now) everywhere. Backend: NestJS with REST and OpenAPI. Types shared through `@dabba/contracts`. Prisma for the database access layer, with raw SQL where the ledger needs it. pnpm workspaces and Turborepo for the monorepo.

## Consequences
- Shared types between API and apps reduce integration bugs.
- NestJS gives structure that matches the module boundaries.
- TypeScript 7.x is not adopted yet because typescript-eslint does not support it; revisit later.
- Rejected: Python and Django (free admin console, but two languages and a weaker fit with the React apps).
