# Changelog

All notable changes are recorded here. Format: Keep a Changelog; versions follow SemVer.

## [Unreleased]

### Added
- Documentation baseline: requirements register, business rules, open questions, personas, journeys, demo scope, UX tokens, architecture overview, data model, integrations and decision records.
- Module and feature docs filled from the register: spec, plan, tasks and test cases for all 16 modules and 12 features.
- Running platform shell: NestJS API with validated config, health check, OpenAPI, standard error shape and request ids.
- Platform module: injectable clock and demo clock, settings with history, idempotency, audit log and working-day calendar, with tests.
- Prisma schema and first migration; append-only protection for the audit log and settings history.
- API contract types generated into `@dabba/contracts`.
- Four Next.js PWA shells (customer, cook, rider, ops) with design tokens, i18n, manifest, icons, service worker and offline page.
- CI workflow, `make setup`, `make dev` and `make check`.
- Identity module: phone and OTP sign-in with a fake sender and dev inbox, staff email and password sign-in with lockout, five roles, a default-deny access guard on every endpoint (with a test that fails on any endpoint missing a rule), user administration and suspension, language preference. Ledger and settings endpoints are now role-restricted; settings can be changed through the API by ops and finance.
- Catalog module: delivery areas, cook profiles with pending, active and suspended status (activation needs an area, a reason and is audited), dishes with diet, allergens and cook-set prices, weekly menus (draft, then published and frozen, with dish snapshots), and per-day capacity with atomic reserve and release that never oversells. Customers can find cooks by area with free places. Capacity maximum and price ceiling are settings.
- Ledger module: append-only double-entry ledger with idempotent posting, reversals, audited manual adjustments, non-negative wallet and advance balances, statements, trial balance and a month-end reconciliation report (read-only API), with property and concurrency tests.
