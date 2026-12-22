# identity: plan

- Module: identity
- Prefix: IDN
- Status: in progress
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Fake OTP sign-in (done, D6.2a)
2. Roles and guards (done, D6.2a)
3. Staff sign-in (done, D6.2a)
4. Language preference (done, D6.2a)
5. Rider user switching on shared phones (IDN-005, later)

Development phase: D6.2a (re-cut from D7) (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies
platform

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Shared rider phones | See spec | Session expiry and quick user switch (later) |

## Out of scope
Requirements marked `later` or Won't in `tasks.md`.
