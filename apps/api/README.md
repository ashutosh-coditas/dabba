# @dabba/api

Backend modular monolith (NestJS 12, Prisma 7, PostgreSQL, Redis). Modules live in `src/modules/<name>/`.
Each module has `docs/` (spec, design, plan, tasks, test-cases) and the layers `domain`, `application`, `infrastructure`, `api`, `tests`.
Other modules are used only through `@modules/<name>` (the module's `index.ts`).

## Run
```bash
pnpm dev            # watch mode on http://localhost:4000 (docs at /docs)
pnpm test           # unit and integration tests (uses the dabba_test database)
pnpm db:migrate:dev # create a new migration after editing prisma/schema/*.prisma
pnpm db:migrate     # apply existing migrations
pnpm db:generate    # regenerate the Prisma client (src/generated, not committed)
```

## Layout
- `src/shared/`: cross-module infrastructure (config validation, database, Redis, errors, request id)
- `src/modules/`: the business modules; `platform` is built, the rest are skeletons with docs
- `src/health/`: `/health`
- `prisma/schema/`: one `.prisma` file per area, `prisma/migrations/`: SQL migrations (append-only tables get triggers by hand)
- `test/`: test setup and the smoke test

## Conventions
- Errors are `{ error: { code, message, details, requestId } }`. Throw `AppError(code, message, status)`; apps translate `code`.
- Money is integer paise. Time comes from the injected `Clock`. Business values come from settings.
- Validation uses zod at the edge.
- After changing controllers or DTOs, run `pnpm contracts` from the repo root and commit the result.
