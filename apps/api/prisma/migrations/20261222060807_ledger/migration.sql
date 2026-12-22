-- CreateEnum
CREATE TYPE "account_type" AS ENUM ('asset', 'liability', 'revenue', 'expense');

-- CreateEnum
CREATE TYPE "entry_direction" AS ENUM ('debit', 'credit');

-- CreateTable
CREATE TABLE "ledger_account" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "type" "account_type" NOT NULL,
    "owner_id" TEXT,
    "non_negative" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ledger_account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journal_entry" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "event_type" TEXT NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "request_hash" TEXT NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,
    "posted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT,
    "reference_type" TEXT,
    "reference_id" TEXT,
    "actor" TEXT NOT NULL,
    "reason" TEXT,
    "reverses_entry_id" UUID,

    CONSTRAINT "journal_entry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journal_line" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "entry_id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "direction" "entry_direction" NOT NULL,
    "amount_paise" BIGINT NOT NULL,
    "line_no" INTEGER NOT NULL,

    CONSTRAINT "journal_line_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ledger_account_code_key" ON "ledger_account"("code");

-- CreateIndex
CREATE INDEX "ledger_account_kind_idx" ON "ledger_account"("kind");

-- CreateIndex
CREATE UNIQUE INDEX "journal_entry_idempotency_key_key" ON "journal_entry"("idempotency_key");

-- CreateIndex
CREATE UNIQUE INDEX "journal_entry_reverses_entry_id_key" ON "journal_entry"("reverses_entry_id");

-- CreateIndex
CREATE INDEX "journal_entry_occurred_at_idx" ON "journal_entry"("occurred_at");

-- CreateIndex
CREATE INDEX "journal_entry_event_type_occurred_at_idx" ON "journal_entry"("event_type", "occurred_at");

-- CreateIndex
CREATE INDEX "journal_entry_reference_type_reference_id_idx" ON "journal_entry"("reference_type", "reference_id");

-- CreateIndex
CREATE INDEX "journal_line_account_id_idx" ON "journal_line"("account_id");

-- CreateIndex
CREATE UNIQUE INDEX "journal_line_entry_id_line_no_key" ON "journal_line"("entry_id", "line_no");

-- AddForeignKey
ALTER TABLE "journal_entry" ADD CONSTRAINT "journal_entry_reverses_entry_id_fkey" FOREIGN KEY ("reverses_entry_id") REFERENCES "journal_entry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_line" ADD CONSTRAINT "journal_line_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "journal_entry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_line" ADD CONSTRAINT "journal_line_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "ledger_account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Amounts are positive integer paise; the direction says which side of the entry.
ALTER TABLE "journal_line" ADD CONSTRAINT "journal_line_amount_positive" CHECK ("amount_paise" > 0);

-- A reversal needs a reason (corrections are never silent).
ALTER TABLE "journal_entry" ADD CONSTRAINT "journal_entry_reversal_has_reason"
  CHECK ("reverses_entry_id" IS NULL OR ("reason" IS NOT NULL AND length(btrim("reason")) > 0));

-- Every entry must balance (debits = credits) when the transaction commits.
-- The checks are deferred so all lines of an entry can be inserted first.
CREATE FUNCTION check_entry_balanced() RETURNS trigger AS $$
DECLARE
  entry uuid;
  debits bigint;
  credits bigint;
  line_count integer;
BEGIN
  IF TG_TABLE_NAME = 'journal_entry' THEN
    entry := NEW.id;
  ELSE
    entry := NEW.entry_id;
  END IF;

  SELECT
    COALESCE(SUM(amount_paise) FILTER (WHERE direction = 'debit'), 0),
    COALESCE(SUM(amount_paise) FILTER (WHERE direction = 'credit'), 0),
    COUNT(*)
  INTO debits, credits, line_count
  FROM journal_line WHERE entry_id = entry;

  IF line_count < 2 THEN
    RAISE EXCEPTION 'journal entry % must have at least two lines', entry
      USING ERRCODE = 'integrity_constraint_violation';
  END IF;
  IF debits <> credits THEN
    RAISE EXCEPTION 'journal entry % is not balanced (debits %, credits %)', entry, debits, credits
      USING ERRCODE = 'integrity_constraint_violation';
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER journal_entry_balanced
  AFTER INSERT ON "journal_entry"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION check_entry_balanced();

CREATE CONSTRAINT TRIGGER journal_line_balanced
  AFTER INSERT ON "journal_line"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION check_entry_balanced();

-- The ledger is append-only: no updates, no deletes (forbid_change() comes from the platform migration).
CREATE TRIGGER journal_entry_append_only
  BEFORE UPDATE OR DELETE ON "journal_entry"
  FOR EACH ROW EXECUTE FUNCTION forbid_change();

CREATE TRIGGER journal_line_append_only
  BEFORE UPDATE OR DELETE ON "journal_line"
  FOR EACH ROW EXECUTE FUNCTION forbid_change();

CREATE TRIGGER ledger_account_append_only
  BEFORE UPDATE OR DELETE ON "ledger_account"
  FOR EACH ROW EXECUTE FUNCTION forbid_change();
