# identity: test cases

- Module: identity
- Prefix: IDN
- Status: built (D6.2a)
- Owner:
- Last updated: 2026-12-22

One draft case per requirement. Refine into Given/When/Then as each requirement is built. Types: unit, integration, property, e2e.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| IDN-TC001 | Verify: Customers, cooks and riders sign in with a phone number and OTP (fake OTP in local mode). Automated: `otp-login.int.test.ts`: end-to-end over HTTP, hashed storage, existing roles kept, wrong, reused and expired codes, attempt limit, rate limit, suspended user. | IDN-001 | integration | done |
| IDN-TC002 | Verify: Five roles with role-based access: customer, cook, rider, ops, finance. Every endpoint checks the role. Automated: `route-access.e2e.test.ts` (every endpoint has a rule; public list asserted), plus role checks in `staff-and-users.int.test.ts` and `ledger.e2e.test.ts`. | IDN-002 | e2e | done |
| IDN-TC003 | Verify: Ops and finance staff sign in with email and password. Automated: `staff-and-users.int.test.ts`: login, case-insensitive email, hashed password, lockout and unlock, suspended staff. | IDN-003 | integration | done |
| IDN-TC004 | Verify: Per-user language preference (English now, Hindi later). Automated: `otp-login.int.test.ts` (set and validate locale). | IDN-004 | integration | done |
| IDN-TC005 | Verify: Riders on shared phones can switch users safely; sessions expire. | IDN-005 | unit | todo |

## Time-travel cases
Use the fake clock: one minute before and after every cutoff, lock, window and payout boundary (see `docs/requirements/business-rules.md`).

## Failure and concurrency cases
Retries, duplicate events, simultaneous requests and partial failure. Covered automatically:
- Two simultaneous correct code verifications create exactly one session.
- Twenty parallel wrong guesses stop at the attempt limit; the right code is then refused.
- Code and session expiry at the exact boundary (one second before and at expiry) and staff lockout at 14m59s and 15m.
- A suspended user's sessions stop working immediately.

Time-travel cases are covered with the fake clock (code expiry, session expiry, rate-limit window, lockout).
