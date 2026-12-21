# Docs index

## Folders
- `requirements/`: requirements register, business rules, open questions (D4)
- `product/`: personas, journeys, scope
- `ux/`: design tokens, components, accessibility
- `architecture/`: overview, data model, integrations, `adr/` decision records
- `engineering/`: git workflow, local setup, conventions
- `runbooks/`: operational procedures
- `demo/`: demo scenario and time simulator guide

Module and feature docs live next to the code (see below).

## Backend modules (`apps/api/src/modules/<name>/docs/`)
| Module | Prefix |
|---|---|
| identity | IDN |
| catalog | CAT |
| customers | CUS |
| subscriptions | SUB |
| meal-orders | ORD |
| assignment | ASN |
| delivery | DLV |
| ledger | LED |
| payments | PAY |
| payouts | POT |
| compensation | CMP |
| notifications | NTF |
| support | SUP |
| ops | OPS |
| growth | GRW |
| platform | PLT |

## Frontend features (`apps/<app>/src/features/<name>/docs/`)
| Feature | Prefix | App |
|---|---|---|
| subscribe | SBC | customer-web |
| skip-meal | SKP | customer-web |
| wallet | WLT | customer-web |
| menu-capacity | MNC | cook-web |
| daily-confirm | DCF | cook-web |
| earnings | ERN | cook-web |
| route-and-deliver | RTD | rider-web |
| offline-sync | OFS | rider-web |
| box-returns | BXR | rider-web |
| exceptions-board | EXB | ops-console |
| reassign-meal | RSM | ops-console |
| finance-ledger | FNL | ops-console |

Each has `spec.md`, `design.md`, `plan.md`, `tasks.md` and `test-cases.md`.
Requirement IDs look like `SUB-012`. Never reuse or renumber an ID.
