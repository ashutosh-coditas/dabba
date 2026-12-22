# ledger: design

- Module: ledger
- Prefix: LED
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Responsibilities and boundaries
Owns accounts, journal entries and lines, balances and reconciliation. Other modules post through one function (`post(event)`); nobody writes ledger tables directly.

## Data model
See `docs/architecture/data-model.md` (ledger section). `journal_entry.idempotency_key` is unique. `journal_line.amount_paise` is positive; direction is debit or credit. A deferred constraint checks debits equal credits at commit. Updates and deletes are rejected by a trigger.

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
