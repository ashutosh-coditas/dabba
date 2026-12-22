# App map

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

Main screens per app for the demo. Feature folders (with their own docs) are named in brackets. Ports are for local development.

## customer-web (port 3000)
- Sign in (phone and OTP)
- Home: today's meal, cutoff countdown, skip button [`skip-meal`]
- Find a cook and subscribe [`subscribe`]
- Wallet and payments [`wallet`]
- Diet, allergens and addresses (profile)
- Notifications

## cook-web (port 3001)
- Sign in
- Today: prep list with allergens, confirm cooking, "I cannot cook today" [`daily-confirm`]
- Weekly menu and capacity [`menu-capacity`]
- Earnings and weekly statements [`earnings`]

## rider-web (port 3002)
- Sign in
- Route: stops in order, picked up and delivered with proof [`route-and-deliver`]
- Sync status and queued actions [`offline-sync`]
- Box returns [`box-returns`]

## ops-console (port 3003)
- Sign in (email and password)
- Exceptions board [`exceptions-board`]
- Reassign a meal [`reassign-meal`]
- Finance: ledger, reconciliation, payouts, CSV export [`finance-ledger`]
- Settings (business rules) and demo clock (non-production)
- Dev inbox (local only)

## API (port 4000)
- `/health`, `/docs` (OpenAPI UI), `/openapi.json`
