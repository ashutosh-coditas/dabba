# identity: spec

- Module: identity
- Prefix: IDN
- Status: in progress
- Owner:
- Last updated: 2026-12-22

## Purpose
Who a user is and what they may do: phone OTP sign-in, staff sign-in, roles and access checks.

## Requirements
Source of truth: `docs/requirements/register.md`. Priority: M must, S should, C could, W won't (deferred).

| ID | Requirement | MoSCoW | Demo | Status |
|---|---|---|---|---|
| IDN-001 | Customers, cooks and riders sign in with a phone number and OTP (fake OTP in local mode). | M | Y | Assumed |
| IDN-002 | Five roles with role-based access: customer, cook, rider, ops, finance. Every endpoint checks the role. | M | Y | Confirmed |
| IDN-003 | Ops and finance staff sign in with email and password. | S | Y | Assumed |
| IDN-004 | Per-user language preference (English now, Hindi later). | S | N | Confirmed |
| IDN-005 | Riders on shared phones can switch users safely; sessions expire. | C | N | Assumed |

## Business rules
Source of truth: `docs/requirements/business-rules.md`. Values come from settings.

None specific to this module yet.

## Acceptance criteria
One per Must requirement. Detailed cases are in `test-cases.md`.

- [x] IDN-001: Customers, cooks and riders sign in with a phone number and OTP (fake OTP in local mode).
- [x] IDN-002: Five roles with role-based access: customer, cook, rider, ops, finance. Every endpoint checks the role.

## Built in D6.2a
- Phone OTP sign-in with a fake sender (codes visible in a dev inbox, optional fixed code for demos), staff email and password sign-in, five roles, a default-deny guard on every endpoint, user administration for ops, suspension, language preference (IDN-004) and session expiry.
- Policy values are placeholder settings under `auth.*` (code lifetime 5 minutes, 5 attempts, 5 codes per hour, 7 day sessions, 5 wrong passwords lock for 15 minutes).
- Cooks and riders must be created by ops before they can sign in; an unknown phone becomes a customer.
- Not built: rider user switching on shared phones (IDN-005), a real SMS provider.

## Edge cases and exceptions
See the exception paths in `docs/product/journeys.md` and the rules above.

## Open questions
- Q-003 (P1): Must all four apps exist at launch, or can the cook side start as WhatsApp plus a simple app?
