# notifications: plan

- Module: notifications
- Prefix: NTF
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Notification port and dev inbox
2. i18n templates
3. Event wiring for the demo events

Development phase: D7 (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies
platform, identity

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Template drift | See spec | Keys are validated against i18n files in tests |

## Out of scope
Requirements marked `later` or Won't in `tasks.md`.
