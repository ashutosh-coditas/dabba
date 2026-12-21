# @dabba/api

Backend modular monolith. Modules live in `src/modules/<name>/`.
Each module has `docs/` (spec, design, plan, tasks, test-cases) and the layers `domain`, `application`, `infrastructure`, `api`, `tests`.
Other modules are used only through `@modules/<name>` (the module's `index.ts`).

Framework code (NestJS, Prisma) is added in D5.
