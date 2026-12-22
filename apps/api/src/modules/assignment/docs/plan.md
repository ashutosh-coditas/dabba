# assignment: plan

- Module: assignment
- Prefix: ASN
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Milestones
1. Matching on area, diet, allergens and capacity
2. Replacement search and fallback
3. Manual override for ops

Development phase: D7 (see `docs/README.md`). Phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies
platform, meal-orders, catalog, customers

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Serving an allergen conflict | See spec | Hard block and tests for every allergen path |
| No replacement available | See spec | Fallback policy and ops visibility |

## Out of scope
Requirements marked `later` or Won't in `tasks.md`.
