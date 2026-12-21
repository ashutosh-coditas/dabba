---
name: module-docs
description: Scaffold the five standard docs (spec, design, plan, tasks, test-cases) for a Dabba backend module or frontend feature. Use when creating a new module or feature, or when a module is missing its docs.
---

# Module docs

## When
Creating a new backend module (`apps/api/src/modules/<name>/`) or a key frontend feature (`apps/<app>/src/features/<name>/`).

## Steps
1. Pick the folder name in kebab-case and a 3 letter requirement prefix (for example `subscriptions` -> `SUB`, `ledger` -> `LED`). Check the prefix is unused: search `docs/requirements/register.md` and existing module docs.
2. Create `<module>/docs/` and copy the five files from `templates/` in this skill, replacing the placeholders `<module>`, `<PREFIX>`, `<date>`.
3. Fill in `spec.md` from `docs/requirements/register.md` and `business-rules.md`. Leave unknowns as `TBD` with an open question, never guess a rule value.
4. Add the module and its prefix to `docs/README.md`.
5. Keep the docs updated in the same change as the code.

## Doc roles
- `spec.md`: what it must do (requirements, rules, acceptance criteria, edge cases).
- `design.md`: how it is built (data model, states, APIs, events, failure modes).
- `plan.md`: order of work (milestones, dependencies, risks, out of scope).
- `tasks.md`: work items with IDs and status.
- `test-cases.md`: cases mapped to spec criteria.

## Rules
- Requirement IDs look like `SUB-012`. Never reuse or renumber an ID.
- Every doc starts with the header block from the template.
- Link, do not copy, content that lives in `docs/`.
