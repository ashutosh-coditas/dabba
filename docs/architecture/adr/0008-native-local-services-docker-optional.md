# ADR-0008: Native local services, Docker optional

- Status: accepted
- Date: 2026-12-22

## Context
Build and demo run on one Mac. PostgreSQL 16 was already installed and a container runtime adds weight. Docker is still useful for parity and onboarding.

## Decision
Run PostgreSQL and Redis natively through Homebrew. Dabba uses its own role and databases in the shared local PostgreSQL server. `compose.yaml` provides the same services in containers as an option (Postgres on 5433). Deployment artifacts are prepared later; nothing runs in a cloud for now.

## Consequences
- Lighter and faster locally.
- The shared Postgres server also hosts another project's databases, so Dabba touches only the `dabba` role and `dabba_*` databases.
- Production parity relies on the optional Docker mode and CI.
