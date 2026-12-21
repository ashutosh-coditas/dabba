# Dabba

Home-cooked lunch subscription marketplace: home cooks, customers, riders and
an ops team on one platform. Built and demoed locally first.

## Status
Foundation phase (D0). See `docs/` for plans and decisions.

## Stack (decided)
TypeScript, NestJS (modular monolith), PostgreSQL, Redis, Next.js PWAs,
pnpm + Turborepo. Everything runs locally via Docker (OrbStack).

## Layout
- `apps/api`: backend modular monolith; modules in `src/modules/<name>/`
- `apps/customer-web`, `cook-web`, `rider-web`, `ops-console`: the four PWAs
- `packages/`: `config` (TypeScript and ESLint presets), `contracts`, `i18n`, `testing`, `ui` (design tokens)
- `docs/`: cross-cutting docs (index in `docs/README.md`)
- `scripts/`, `infra/`

Module and feature docs live next to the code (spec, design, plan, tasks, test-cases).

## Commands
`pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `make doctor`.
Local setup: `docs/engineering/local-setup.md`.

## Working agreements
See `AGENTS.md` and `docs/engineering/git-workflow.md`.
