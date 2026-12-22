# catalog: design

- Module: catalog
- Status: built (D6.2b); unavailability and backup cooks are D7
- Owner:
- Last updated: 2026-12-22

## Responsibilities and boundaries

Owns delivery areas, cook profiles, dishes, weekly menus and each cook's capacity per day.
It does not know about customers, subscriptions or orders. Later modules call it through `index.ts` only:

- `CapacityService.reserve / release` take and give back one place on a cook's day (used by meal orders, D6.5).
- `CookService`, `MenuService.publishedItem`, `CapacityService.spotsLeft` answer "who can serve this area, what is on the menu, how many places are left".
- `isSafeFor / isDietCompatible / conflictingAllergens` decide whether a dish is allowed for a customer's diet and allergens.

It depends on `platform` (settings, audit, clock, calendar) and `identity` (the cook's user).

## Data model

| Table | Key columns and rules |
|---|---|
| `kitchen_area` | `code` unique, `name`, `is_active`. Delivery areas that ops define. |
| `cook` | One per cook user. `status` pending, active or suspended. `daily_capacity` (CHECK at least 1) is the standard capacity. |
| `cook_area` | Many-to-many cook and area; primary key is both columns. |
| `dish` | Belongs to a cook. `diet` (non_veg, veg, jain), `no_onion_garlic`, `allergens` (CHECK: every code is one of the ten known), `price_paise` (CHECK greater than 0), `is_active` (archive, never delete). |
| `menu_week` | One per cook and week; `week_start` is a Monday (CHECK on ISO weekday); `status` draft or published. |
| `menu_item` | One dish per service date in a week. Holds a snapshot of the dish (name, diet, onion/garlic flag, allergens, price) so later dish edits never change what a customer saw. |
| `cook_capacity_day` | Primary key cook and date. `capacity`, `reserved`; CHECK `0 <= reserved <= capacity`. Rows are created on first use from the cook's standard capacity. |

Database triggers keep a published week frozen: no update or delete of the week, and no insert, update or delete of its items. Items must fall inside their week.

## State machines

- Cook: `pending -> active <-> suspended`. Activation needs at least one area and records who and why. Only active cooks are visible to customers and can take orders.
- Menu week: `none -> draft -> published`. A draft can be replaced any number of times. Publishing re-snapshots the dishes, needs at least one item and an active cook, and cannot be undone (Q-014 is still open; this is the safe default).

## APIs and events

- `GET /v1/catalog/areas`, `POST /v1/catalog/areas`, `POST /v1/catalog/areas/:id/(deactivate|activate)` (ops).
- `GET /v1/catalog/cooks?areaId&date&status`, `GET /v1/catalog/cooks/:id`, `GET /v1/catalog/cooks/:id/menu?weekStart`.
- `POST /v1/catalog/cooks`, `PUT /v1/catalog/cooks/:id/areas`, `POST /v1/catalog/cooks/:id/(activate|suspend)` (ops).
- Cook studio, cook role only: `/v1/cook/profile`, `/v1/cook/dishes`, `/v1/cook/menus/:weekStart` (GET, PUT draft, POST publish), `/v1/cook/capacity` (GET range, PUT `:date`).

No events yet.

## Dependencies

`platform` (SettingsService, AuditService, Clock, CalendarService) and `identity` (UserService, to check the cook role). Settings: `cook.capacity_max` (40) and `catalog.max_dish_price_paise` (100000).

## Failure modes

- Overselling a day: `reserve` is one atomic `UPDATE ... WHERE reserved + n <= capacity`; the CHECK is the backstop. Test: 50 parallel reserves on 10 places give exactly 10.
- Lowering capacity below places already taken: refused (409 `capacity_below_reserved`).
- Two publishes at once: the status flip is conditional; the loser gets 409 `menu_already_published`.
- Editing a published menu through any path: service check first, database trigger as the backstop.
- Hidden cooks: pending and suspended cooks return 404 to customers (not 403) so their existence is not leaked.

## Security and privacy notes

Cook endpoints require the cook role and always act on the caller's own profile; a dish or menu of another cook returns 404. Admin actions need ops and a reason, and are audited. No customer data is held here.

## Decisions

- Allergens are a fixed list of ten codes, checked in code and in the database; the test suite compares the two.
- Dish price is whatever the cook sets, within a configurable ceiling (CAT-003).
- Snapshot on the menu item, not a reference, so history stays correct (supports CAT-007 and ORD allergen snapshots).
