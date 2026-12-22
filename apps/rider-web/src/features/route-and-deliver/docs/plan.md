# route-and-deliver: plan

- Module: route-and-deliver
- Prefix: RTD
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Screens and states (loading, empty, error, offline) with tokens and i18n keys
2. Wire to the API through `@dabba/contracts`
3. Playwright journey and accessibility check

Development phase: D8. Backing modules must be built first (D6, D7).

## Dependencies
Backend modules behind the requirements in `spec.md`; `@dabba/ui` tokens; `@dabba/i18n`.

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Screen built before the rule is settled | Rework | Build after the module spec and open questions are settled or defaulted |

## Out of scope
Native features and Hindi translation (keys only).
