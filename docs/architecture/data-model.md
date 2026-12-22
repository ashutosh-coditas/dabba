# Data model (draft)

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

Draft for the demo scope. The schema is built module by module in D5 to D7 using Prisma migrations. Tables not yet created are marked **planned**.

## Conventions
- Table and column names are `snake_case`; Prisma models map to them.
- Primary keys are UUIDs (v7 where available) so they sort by time.
- Money is `BIGINT` in **paise** (never float). Column names end in `_paise`.
- Timestamps are `timestamptz` in UTC. Business dates (`service_date`) are `date` in Asia/Kolkata.
- Every table has `created_at`; mutable tables also have `updated_at`.
- Ledger tables are append-only (updates and deletes are blocked by database rules).
- Settings and audit tables keep history.
- Foreign keys are enforced. Enumerations are PostgreSQL enums or checked text.

## platform (created in D5)
| Table | Purpose | Key columns and constraints |
|---|---|---|
| `setting` | Current and historical business values | `key`, `value` (jsonb), `effective_from`, `created_by`, `reason`; unique (`key`, `effective_from`) |
| `audit_log` | Who did what and why | `actor_id`, `actor_role`, `action`, `entity_type`, `entity_id`, `reason`, `before` (jsonb), `after` (jsonb), `at` |
| `idempotency_record` | Execute-once for commands and webhooks | `scope`, `key`, `request_hash`, `response` (jsonb), `status`; unique (`scope`, `key`) |
| `holiday` | Non-working days | `date` (unique), `name` |

## identity (built, D6.2a)
| Table | Purpose | Key columns and constraints |
|---|---|---|
| `app_user` | Anyone who can sign in | `phone` unique (`+91XXXXXXXXXX`), `email` unique (lower case), `role` (customer, cook, rider, ops, finance), `status` (active, suspended), `locale`. CHECK: phone for customer, cook and rider; email for ops and finance |
| `staff_credential` | Password login for staff | `user_id`, `password_hash` (salted scrypt), `failed_attempts`, `locked_until`. Trigger: staff users only |
| `otp_challenge` | One-time codes | `phone`, `code_salt`, `code_hash`, `expires_at`, `attempts`, `consumed_at`. The code is never stored |
| `session` | Signed-in devices | `user_id`, `token_hash` unique (SHA-256 of a random token), `method`, `expires_at`, `revoked_at` |

## customers (planned)
`customer` (user, name), `address` (customer, label, lat, lng, handover_note, handover_contact), `dietary_profile` (customer or member, diet, allergens[]).

## catalog (built, D6.2b)

| Table | Notes |
|---|---|
| `kitchen_area` | `code` unique, `name`, `is_active` |
| `cook` | `user_id` unique, `kitchen_name`, `status` (pending, active, suspended), `daily_capacity` (CHECK at least 1) |
| `cook_area` | Cook and area, composite primary key |
| `dish` | `cook_id`, `diet` (non_veg, veg, jain), `no_onion_garlic`, `allergens[]` (CHECK: known codes only), `price_paise` (CHECK greater than 0), `is_active` |
| `menu_week` | Unique per cook and `week_start` (CHECK Monday); `status` draft or published |
| `menu_item` | Unique per week and `service_date`; snapshot of the dish (name, diet, allergens, price). Triggers freeze items of a published week and keep dates inside the week |
| `cook_capacity_day` | Primary key (`cook_id`, `service_date`); **CHECK `0 <= reserved <= capacity`**; rows created lazily from the cook's standard capacity |

Planned for D7: `cook_unavailability`, backup-cook flag.

## subscriptions (planned)
`plan`, `subscription` (customer, cook, plan, status, period start and end), `subscription_member`, `skip` (subscription, service_date, kind: skip or pause, reason, created_at), `redirect`.

## meal-orders (planned)
`meal_order` (`subscription_id`, `service_date`, `cook_id`, `status`, `price_paise`, address snapshot, diet and allergen snapshot; unique (`subscription_id`, `member_id`, `service_date`)). States: `scheduled`, `locked`, `cooking`, `picked_up`, `delivered`, `failed`, `skipped`, `cancelled`. Transitions are checked in code and logged in `meal_order_event`.

**Capacity reservation (atomic).** One statement does the check and the reservation, so concurrent bookings cannot overshoot:
```sql
update cook_capacity_day
set reserved = reserved + 1
where cook_id = $1 and service_date = $2 and reserved < capacity
returning reserved;   -- no row returned means full
```

## assignment (planned)
`assignment` (meal_order, cook, reason: original or replacement, decided_by), `replacement_attempt`.

## delivery (planned)
`route`, `stop` (route, kind: pickup or drop, meal_order, sequence, planned and actual times), `delivery_proof` (photo ref, OTP, handover note), `delivery_attempt` (reason), `container` (steel box: status, holder), `container_event`, `rider_action_log` (client action id, client timestamp, server timestamp; unique on client action id for idempotent sync).

## ledger (built, D6.1)
Double-entry, append-only.
- `ledger_account` (`code` unique, e.g. `customer_wallet:<id>`; `kind`, `type`: asset, liability, revenue or expense; `owner_id`; `non_negative`).
- `journal_entry` (`id`, `event_type`, `idempotency_key` **unique**, `request_hash`, `occurred_at`, `posted_at`, `description`, `reference_type` and `reference_id`, `actor`, `reason`, `reverses_entry_id` unique).
- `journal_line` (`entry_id`, `account_id`, `direction`: debit or credit, `amount_paise` > 0, `line_no`).
- A deferred constraint trigger checks, at commit, that each entry has at least two lines and equal debits and credits.
- Updates and deletes are rejected by a trigger. Corrections are new entries with `reverses_entry_id`.

**Chart of accounts**
| Account | Type | Meaning |
|---|---|---|
| `gateway_clearing` | asset | Money held at the gateway or bank |
| `customer_advance:<customer>` | liability | Prepaid money not yet earned |
| `customer_wallet:<customer>` | liability | Credits owed to the customer |
| `cook_payable:<cook>` | liability | Owed to the cook |
| `rider_payable:<rider>` | liability | Owed to the rider |
| `commission_revenue` | revenue | Platform commission |
| `penalty_income` | revenue | Penalties charged to cooks and riders |
| `compensation_expense` | expense | Compensation given to customers |
| `rounding_adjustment` | expense | Rounding remainder (BR-028) |

**Postings (draft)**
| Event | Debit | Credit |
|---|---|---|
| Advance paid | `gateway_clearing` | `customer_advance` |
| Meal delivered | `customer_advance` (price) | `cook_payable` (price − commission), `commission_revenue` (commission) |
| Skip before cutoff | `customer_advance` | `customer_wallet` |
| Wallet applied to a new cycle | `customer_wallet` | `customer_advance` |
| Compensation to customer | `compensation_expense` | `customer_wallet` |
| Compensation charged to cook | `cook_payable` | `compensation_expense` |
| Compensation charged to rider | `rider_payable` | `compensation_expense` |
| Late cancel penalty | `cook_payable` | `penalty_income` |
| Cook payout | `cook_payable` | `gateway_clearing` |
| Refund to source | `customer_wallet` | `gateway_clearing` |

## payments, payouts, compensation (planned)
`payment` (provider reference, amount, status), `payment_event` (provider event id **unique**, for webhook dedupe), `refund`, `payout` (cook, period, status, statement), `payout_line`, `compensation_claim` (meal_order, case, fault, amount, decided_by, evidence refs).

## notifications, support, ops, growth (planned)
`notification` (channel, template key, params, status, to), `complaint`, `exception_alert` (meal_order, rule, raised_at, resolved_at), `trial_use`, `referral`.

## Invariants (tested)
1. Each journal entry's debits equal its credits.
2. A repeated idempotency key never creates a second entry.
3. `reserved <= capacity` for every cook and date, even under concurrency.
4. No meal order is delivered twice; no order exists twice for one subscription, member and date.
5. Sum over all accounts is zero; wallet and advance balances are never negative.
6. A rider action synced twice is applied once.
