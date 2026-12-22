# ledger: design

- Module: ledger
- Prefix: LED
- Status: built (D6.1)
- Owner:
- Last updated: 2026-12-22

## Responsibilities and boundaries

Owns accounts, journal entries and lines, balances and reconciliation. Other modules post through one function (`post(event)`); nobody writes ledger tables directly.

## Data model

See `docs/architecture/data-model.md` (ledger section). `journal_entry.idempotency_key` is unique. `journal_line.amount_paise` is positive; direction is debit or credit. A deferred constraint checks debits equal credits at commit. Updates and deletes are rejected by a trigger.

## As built

Layout: `domain` (pure: money, chart of accounts, event templates), `application` (`LedgerService` writes, `LedgerQueryService` reads), `api` (read-only controller). Other modules import only from `@modules/ledger`.

- **Chart of accounts**: fixed list in `domain/accounts.ts` (see `docs/architecture/data-model.md`). Accounts are created on first use. `customer_advance` and `customer_wallet` are non-negative.
- **Events**: `record(event)` turns a business event (advance paid, meal delivered, skip credit, wallet applied, compensation, penalty, cook payout, refund to source) into balanced lines using pure templates. The idempotency key is `<event type>:<reference>`.
- **Idempotency**: the key is unique in the database. A request hash detects the same key with different content (`idempotency_key_reused`, 422). A concurrent duplicate loses the unique-key race and returns the winner's entry as a replay.
- **Atomic balance checks**: inside the transaction the touched accounts are locked `FOR UPDATE` in id order (no deadlocks), the entry is inserted, and non-negative accounts are re-summed. A negative result aborts the transaction (`insufficient_balance`, 409). Simultaneous spends therefore cannot overdraw.
- **Database guards**: a deferred constraint trigger requires at least two lines and equal debits and credits at commit; a check requires positive line amounts; triggers reject update and delete on entries, lines and accounts. These hold even for code that bypasses the service.
- **Reversals**: `reverse(entryId, { reason, actor })` posts the opposite lines with `reverses_entry_id` (unique, so at most once) and writes an audit row. A reversal that would overdraw is refused.
- **Manual adjustment**: `adjust({ reason, ... })` requires a reason and writes an audit row.
- **Rounding**: the commission is `price x rate_bps / 10000` rounded half up with BigInt maths. The cook share is `price - commission`, so the two parts always equal the price and no remainder is produced. The `rounding_adjustment` account exists for future cases that do need a remainder (BR-028).
- **Reconciliation**: `reconciliation(from, to)` takes Asia/Kolkata business dates (at most 366 days). Movements are by entry `occurred_at` in the period; closing balances are cumulative to the end of the period.

## Posting API

`post({ eventType, idempotencyKey, occurredAt, lines[], reference })`. If the key exists, return the original entry (no second effect). A mismatch of the request body for the same key is an error.

## Invariants (tested as properties)

- Each entry balances. The sum of all accounts is zero.
- Same key twice gives one entry.
- Wallet and advance balances never go negative.
- Corrections are reversing entries (`reverses_entry_id`).

## Failure modes

A failure midway rolls back the whole entry. A crash after commit but before the caller records success is safe because the retry returns the original entry.

## Security and privacy notes

Finance and ops read; only the posting API writes. Manual adjustments need a reason and write an audit row.
