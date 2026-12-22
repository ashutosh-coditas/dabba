# identity: design

- Module: identity
- Status: built (D6.2a)
- Owner:
- Last updated: 2026-12-22

## Responsibilities and boundaries
Owns people who can sign in (`app_user`), how they prove who they are (phone OTP, staff password), sessions, and the access guard. It does not own profiles (customers, catalog own those) or business rules about who may do what beyond the five roles.

Public interface is `index.ts`. The decorators other modules use to protect endpoints (`@Public()`, `@Authenticated()`, `@Roles(...)`, `@CurrentUser()`) live in `src/shared/auth/auth.ts`, because every module needs them and `platform` sits below `identity`.

## Data model
See `docs/architecture/data-model.md`.
- `app_user`: `phone` (unique, `+91XXXXXXXXXX`), `email` (unique, lower case), `role`, `status`, `locale`. A check constraint requires a phone for customer, cook and rider, and an email for ops and finance.
- `staff_credential`: salted scrypt hash, failed attempts, lock time. A trigger allows credentials only for staff users.
- `otp_challenge`: salted hash of the code, expiry, attempts, consumed time. The code is never stored.
- `session`: SHA-256 of a random 256-bit bearer token, expiry, revoked time, method.

## State machines
- User: `active` to `suspended` and back. Suspending revokes every session at once.
- OTP challenge: issued, then consumed (used, replaced by a newer code, or locked after too many wrong guesses) or expired.

## APIs and events
| Endpoint | Access | Purpose |
|---|---|---|
| `POST /v1/auth/otp/request` | public | Send a code (rate limited per phone per hour) |
| `POST /v1/auth/otp/verify` | public | Sign in. A new phone becomes a customer; cooks and riders must exist first |
| `POST /v1/auth/staff/login` | public | Email and password for ops and finance |
| `POST /v1/auth/logout` | any signed-in user | End this session |
| `GET`, `PATCH /v1/auth/me` | any signed-in user | Read profile, set language |
| `GET /v1/users`, `POST /v1/users` | ops | List (phone masked), create cook, rider or customer |
| `POST /v1/users/:id/suspend`, `/reactivate` | ops | Needs a reason; audited |
| `GET /v1/dev/otp-inbox?phone=` | public, only when `DEV_INBOX_ENABLED` | Read the codes the fake sender "sent" |
| `GET /v1/platform/settings`, `PUT /v1/platform/settings/:key` | ops, finance | Read and change business values (audited, never retroactive) |

Staff accounts are created only by `pnpm --filter @dabba/api staff:create` (password from `STAFF_PASSWORD`), never over HTTP, so nobody can grant themselves access.

## Dependencies
`platform` (clock, settings, audit). The OTP sender is a port (`OtpSender`); the local adapter keeps codes in memory and shows them in the dev inbox (ADR 0005).

## Failure modes
- Wrong, expired, reused or locked code: the same `invalid_code` answer in every case, so nothing leaks about which one it was.
- Parallel guesses: an attempt is reserved with a conditional update before the code is compared, so the limit cannot be beaten by racing requests.
- Two simultaneous correct verifications: the code is consumed with a conditional update, so exactly one wins.
- Wrong staff password and unknown email give the same answer and the same amount of work. Five wrong passwords lock the account for 15 minutes (settings).
- Suspended users cannot sign in and their existing sessions stop working at once.

## Security and privacy notes
- A guard runs on every endpoint. An endpoint with no access rule is refused (403), and a test fails the build if one exists (`route-access.e2e.test.ts`). The public list is asserted exactly.
- Tokens, codes and passwords are only ever stored as hashes. Phone numbers are masked in lists (BR-050).
- `FAKE_OTP_CODE` and `DEV_INBOX_ENABLED` are refused when `NODE_ENV=production`.
- Policy values (code lifetime, attempts, requests per hour, session length, lockout) are settings under `auth.*` with placeholder defaults.

## Decisions
Sessions are opaque random tokens stored hashed, not JWTs: they can be revoked instantly (suspension, logout), need no signing secret, and expiry is checked against the injectable clock.
