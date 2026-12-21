# Dabba

Home-cooked lunch subscription marketplace: home cooks, customers, riders and
an ops team on one platform. Built and demoed locally first.

## Status
Foundation phase (D0). See `docs/` for plans and decisions.

## Stack (decided)
TypeScript, NestJS (modular monolith), PostgreSQL, Redis, Next.js PWAs,
pnpm + Turborepo. Everything runs locally via Docker (OrbStack).

## Layout
`apps/` (api and four web apps), `packages/` (shared code), `docs/`, `scripts/`,
`infra/`. Module docs live inside each module (spec, design, plan, tasks,
test-cases).

## Working agreements
See `AGENTS.md` and `docs/engineering/git-workflow.md`.
