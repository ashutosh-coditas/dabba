# Dabba

Home-cooked lunch subscription marketplace: home cooks, customers, riders and
an ops team on one platform. Built and demoed locally first.

## Status
Foundation is complete (D0 to D5): repo, guardrails, tooling, monorepo, documentation baseline and the running platform shell.
D6 (core domain) is in progress: the ledger (D6.1), sign-in with roles (D6.2a) and the catalog (D6.2b) are built. Next: customers (D6.2c), then payments, subscriptions and meal orders. See `docs/` for plans and decisions.

## Stack
TypeScript, NestJS (modular monolith), PostgreSQL 16 with Prisma, Redis, Next.js PWAs with Tailwind,
pnpm + Turborepo. Everything runs locally: native Postgres and Redis (Docker is optional).

## Quick start
```bash
make setup     # first time: tools, .env, databases, dependencies, schema
make dev       # API on :4000 and the four apps on :3000 to :3003
```
| What | Address |
|---|---|
| API and OpenAPI docs | http://localhost:4000/docs |
| Customer app | http://localhost:3000 |
| Cook app | http://localhost:3001 |
| Rider app | http://localhost:3002 |
| Ops console | http://localhost:3003 |

## Layout
- `apps/api`: backend modular monolith; modules in `src/modules/<name>/`
- `apps/customer-web`, `cook-web`, `rider-web`, `ops-console`: the four PWAs
- `packages/`: `config` (TypeScript and ESLint presets), `contracts` (API types generated from OpenAPI), `i18n`, `testing` (fake clock), `ui` (design tokens, Tailwind theme, PWA helpers)
- `docs/`: cross-cutting docs (index in `docs/README.md`)
- `scripts/`, `infra/`

Module and feature docs live next to the code (spec, design, plan, tasks, test-cases).

## Commands
| Command | Does |
|---|---|
| `make check` | format check, lint, typecheck, test and build (what CI runs) |
| `pnpm test` | all tests (needs the local Postgres and Redis) |
| `pnpm contracts` | regenerate `packages/contracts` after changing the API |
| `pnpm db:migrate` | apply database migrations |
| `make doctor` | check the local environment |

Local setup details: `docs/engineering/local-setup.md`.

## Working agreements
See `AGENTS.md` and `docs/engineering/git-workflow.md`.
