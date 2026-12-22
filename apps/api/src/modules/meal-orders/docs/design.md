# meal-orders: design

- Module: meal-orders
- Prefix: ORD
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Responsibilities and boundaries
Owns meal orders, their state machine and cook capacity per day.

## State machine
`scheduled -> locked -> cooking -> picked_up -> delivered`, with side exits `skipped` (before lock), `cancelled`, and `failed` (with a reason). Every transition is a function that checks the current state and writes a `meal_order_event`.

## Jobs
- Order generation (daily): one order per subscription member per working day, unless skipped, paused or a holiday.
- Daily lock (at the cutoff): lock orders, snapshot diet and allergens, confirm the capacity reservation.

## Capacity
Reservation uses one conditional update (`reserved < capacity`) so concurrent requests cannot overshoot. A CHECK constraint is the backstop.

## Failure modes
Job re-run is safe (unique key on subscription, member and date). A lock that fails halfway resumes from unlocked orders.

## Dependencies
subscriptions (what to generate), catalog (capacity), customers (snapshots), ledger (revenue on delivery).
