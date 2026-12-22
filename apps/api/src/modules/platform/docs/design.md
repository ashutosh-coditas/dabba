# platform: design

- Module: platform
- Prefix: PLT
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Responsibilities and boundaries
Foundations used by all modules: Clock, settings, idempotency, audit and holiday calendar. It depends on nothing else.

## Clock
`Clock` port with a system clock and a controllable demo clock (non-production only, BR-052). Domain code never calls `Date.now()`.

## Settings
Typed reads by key with change history (`effective_from`, reason, who). A read returns the value effective at a given time. Writes are audited.

## Idempotency
`execute(scope, key, requestHash, fn)`: first call runs `fn` and stores the response; repeats return the stored response; the same key with a different request is an error.

## Audit
`audit.record({ actor, action, entity, reason, before, after })`, append-only.

## Holiday calendar
`isWorkingDay(date)` from `calendar.working_days` and the `holiday` table.

## As built (D5)
- Tables: `setting`, `audit_log`, `idempotency_record`, `holiday` (`apps/api/prisma/schema/platform.prisma`). `setting` and `audit_log` are append-only (database trigger `forbid_change`).
- Settings are typed definitions (`defineSetting`) in a registry. Each module registers its own definitions as it is built; unknown keys cannot be read or written. Reads fall back to the definition's default until a value is recorded.
- Settings can be changed through the API by ops and finance (`PUT /v1/platform/settings/:key`, D6.2a). A reason is required, the change is audited, the value is validated, and it cannot take effect in the past.
- The demo clock exists only when `DEMO_CLOCK_ENABLED=true`; environment validation refuses it in production.

## API
| Method and path | Purpose |
|---|---|
| `GET /health` (public) | Database and Redis status (503 if either is down) |
| `GET /v1/platform/clock` (public) | Current instant, business date, clock source and mode |
| `POST /v1/platform/clock/set`, `/advance`, `/reset` (ops) | Move the demo clock (403 unless enabled) |
| `GET /v1/platform/settings` (ops, finance) | Every setting with its value now and source |
| `GET /v1/platform/settings/:key/history` (ops, finance) | Change history of one setting |
| `PUT /v1/platform/settings/:key` (ops, finance) | Record a new value with a reason |
