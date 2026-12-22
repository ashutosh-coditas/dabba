# catalog: plan

- Module: catalog
- Prefix: CAT
- Status: in progress (D6.2b done; D7 remaining)
- Owner:
- Last updated: 2026-12-22

## Milestones

1. Cooks, kitchens, areas (done, D6.2b)
2. Menus, dishes, prices (done, D6.2b)
3. Capacity per day (done, D6.2b); unavailability (D7)
4. Backup cook enrolment (D7)

Development phases: D5 platform shell, D6 core domain, D7 operations logic, D8 apps, D9 demo.

## Dependencies

platform, identity

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Menu changes after subscribers pay | See spec | Published menus are frozen and snapshot the dish; price changes from next cycle (BR-016, with subscriptions) |
| Overselling a cook's day | Meals the cook cannot make | Atomic reserve plus a database CHECK; concurrency test |

## Out of scope

Requirements marked `later` or Won't in `tasks.md`. Cook unavailability (CAT-005) and backup cooks (CAT-009) move to D7 with the replacement logic.
