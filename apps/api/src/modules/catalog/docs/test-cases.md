# catalog: test cases

- Module: catalog
- Prefix: CAT
- Status: in progress
- Owner:
- Last updated: 2026-12-22

Types: unit, integration, property, e2e. Tests live in `src/modules/catalog/tests/`.

| ID | Case | Requirement | Type | Status |
|---|---|---|---|---|
| CAT-TC001 | A cook builds a draft week, publishes it, and customers then see dishes with allergens and prices; drafts are invisible to customers. Bad weeks, dates, holidays, duplicates and foreign or archived dishes are refused. (`dishes-and-menus`) | CAT-001 | integration | done |
| CAT-TC001a | Diet compatibility matrix and allergen hard block, including properties: a Jain dish fits every diet need, any allergen overlap blocks. (`diet`) | CAT-001 | unit, property | done |
| CAT-TC002 | A cook sets capacity per day within the platform maximum (a setting); cannot lower below places taken; reserve and release are atomic. (`capacity`) | CAT-002 | integration | done |
| CAT-TC002a | 50 simultaneous reserves on 10 places give exactly 10; mixed reserve and release stay consistent; the database CHECK refuses an oversold day. (`capacity`) | CAT-002 | integration | done |
| CAT-TC003 | A cook sets and changes her own prices, within the configurable ceiling; zero, negative, fractional and too-high prices are refused. (`dishes-and-menus`) | CAT-003 | integration | done |
| CAT-TC004 | Customers find active cooks by area with free places on a date; pending and suspended cooks are hidden (404) from customers but visible to ops and to the cook. (`cooks-and-areas`) | CAT-004 | integration | done |
| CAT-TC005 | A cook marks a day unavailable and replacement is triggered. | CAT-005 | integration | todo (D7) |
| CAT-TC006 | Menu publishing deadline and change rules. | CAT-006 | unit | blocked (Q-014) |
| CAT-TC007 | A published menu never changes when the dish is edited later; frozen in the service and by database triggers; concurrent publish gives one winner. (`dishes-and-menus`) | CAT-007 | integration | done (menu part) |
| CAT-TC008 | Cook activation needs an area, a reason and is audited; only ops can administer cooks. (`cooks-and-areas`) | CAT-008 | integration | done (status part) |
| CAT-TC009 | Ops can enrol a cook as a backup cook. | CAT-009 | integration | todo (D7) |

## Time-travel cases

- Today's date is allowed in a draft; one minute after midnight IST it is "in the past" (`dishes-and-menus`).
- Changing `cook.capacity_max` through settings changes the allowed capacity immediately (`capacity`).

## Failure and concurrency cases

- Parallel reserves never oversell; parallel publishes give one 200 and one 409.
- Release without a reservation is refused.
- Reserving for a pending or suspended cook is refused.
