# Docs index

## Folders
- `requirements/`: [register](requirements/register.md), [business rules](requirements/business-rules.md), [open questions](requirements/open-questions.md)
- `product/`: [personas](product/personas.md), [journeys](product/journeys.md), [demo scope](product/demo-scope.md)
- `ux/`: [design tokens](ux/design-tokens.md), [principles](ux/principles.md), [app map](ux/app-map.md)
- `architecture/`: [overview](architecture/overview.md), [data model](architecture/data-model.md), [integrations](architecture/integrations.md), [decision records](architecture/adr/README.md)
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

Design docs for the core modules (ledger, meal-orders, subscriptions, assignment, delivery, platform) are written. The others are skeletons to fill before that module is built.
