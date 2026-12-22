# Dabba: instructions for AI agents

## Project
Home-cooked lunch subscription platform (cooks, customers, riders, ops).
Local-first build and demo. Stack: TypeScript, NestJS, PostgreSQL, Redis,
Next.js PWAs, pnpm + Turborepo.

## Always
- The workspace path contains a space ("FDE role"): quote paths in commands.
- Naming: kebab-case folders and files; `name.type.ts` for code files.
- Each module has `docs/{spec,design,plan,tasks,test-cases}.md`; update them in
  the same change as the code.
- Money is integer paise. Ledger entries are append-only and idempotent.
- Business time zone is Asia/Kolkata; store UTC; use the injectable clock.
- No hard-coded user-facing strings (use i18n); no hard-coded colors (use tokens).
- Business rule values (cutoff, commission, prices) are settings, not code.
- Never commit secrets or real customer data.

## Commands
`make setup` (first time), `make dev`, `make check` (what CI runs), `pnpm contracts`
after API changes, `pnpm theme` after token changes.

## Git
- Short-lived branches from `main`: `type/short-description`.
- Conventional Commits. Squash merge. No Jira key.
- Show commit title, body and PR text and wait for explicit confirmation
  before any commit, push or PR.
- No Cursor or AI attribution anywhere (no Co-authored-by trailer).
- After a commit, check `git log -1 --format=%B` for a stray trailer.

## Definition of done
Typecheck, lint and tests pass; docs updated; no new secrets.
