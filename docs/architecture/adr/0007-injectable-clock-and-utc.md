# ADR-0007: Injectable clock, UTC storage, Asia/Kolkata rules

- Status: accepted
- Date: 2026-12-22

## Context
Cutoffs, the daily lock, the lunch window and payout day are all time-driven. The demo must jump to any time. Time zones and boundaries are a common source of bugs.

## Decision
All time comes from a `Clock` port. Timestamps are stored in UTC. Business rules are evaluated in Asia/Kolkata. The demo clock can be set in non-production environments only. Tests use a fake clock and cover boundaries.

## Consequences
- Deterministic tests and a controllable demo.
- No direct `Date.now()` or `new Date()` in domain code (enforced by review and rule).
- India has no daylight saving, which keeps this simple; the same design handles other zones later.
