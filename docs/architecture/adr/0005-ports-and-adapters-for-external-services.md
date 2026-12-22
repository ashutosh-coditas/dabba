# ADR-0005: Ports and adapters for external services

- Status: accepted
- Date: 2026-12-22

## Context
Payments, messaging, OTP and maps are not available or not wanted locally. The demo must show failure cases (duplicate webhook, failed payout) on demand.

## Decision
Every external service is a port owned by a module, with a fake adapter that can misbehave on command, selected by configuration. Real adapters are added later without changing business logic. See `integrations.md`.

## Consequences
- The demo and tests run with no accounts or network.
- Failure paths are easy to show and test.
- Fakes can drift from real providers, so real adapters need their own contract tests when added.
