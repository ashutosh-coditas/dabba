# @dabba/ops-console

Operations and finance console. Next.js (App Router) with Tailwind, running on http://localhost:3003.
Screens live in `src/features/<feature>/`, each with `docs/` (spec, design, plan, tasks, test-cases).
User-facing strings go through `@dabba/i18n`; colors, radii and fonts come from `@dabba/ui` tokens.

The shell has: a home page with an API status check, a web app manifest, generated icons (`/icons/192`, `/icons/512`),
a service worker (`/sw.js`, registered in production builds) and an offline page. Screens arrive in D8.

```bash
pnpm dev     # needs the API running for the status card (make dev starts everything)
```
