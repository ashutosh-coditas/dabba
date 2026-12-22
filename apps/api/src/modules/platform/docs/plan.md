# platform: plan

- Module: platform
- Prefix: PLT
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Clock with system and controllable modes (done, D5)
2. Settings store with history and typed reads (done, D5)
3. Idempotency helper and audit log (done, D5)
4. Holiday calendar and working-day check (done, D5)
5. Seed generator (D9)

Development phase: D5 (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies
none (everything else depends on it)

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Settings misuse (values read without validation) | See spec | Typed accessors and validation at write |

## Out of scope
Requirements marked `later` or Won't in `tasks.md`.
