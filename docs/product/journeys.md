# Journeys

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

Each journey has a **happy path** and the **exceptions**, because most of Dabba's pain is in the exceptions. Requirement IDs link to `register.md` and rule IDs to `business-rules.md`.

## J1. Customer subscribes
1. Neha signs in with her phone number and an OTP (IDN-001).
2. She adds a delivery address and sets her diet and allergens (CUS-001, CUS-002).
3. She browses cooks that serve her area and chooses one (CAT-004).
4. She picks a plan and pays the month in advance (SUB-001, PAY-001).
5. The advance is recorded as a liability in the ledger (LED-003).

**Exceptions**
- The cook is full: she is offered another cook or a waitlist (ORD-005, BR-012).
- No cook is allergen-compatible: she is told clearly, not shown a risky option (BR-020).
- Payment fails or the webhook arrives twice: no duplicate charge (PAY-002, LED-002).

## J2. Customer skips, pauses or redirects
1. Neha opens the app and sees today's meal and the time left until the cutoff (SUB-005).
2. She taps Skip, or picks dates to Pause, or Redirects one day to another saved address (SUB-002 to SUB-004).
3. The meal is credited back to her wallet at once, and she sees why (SUB-006, BR-005).

**Exceptions**
- After the cutoff, the app says no credit is given, and offers a sickness exception if she has one left (SUB-007, BR-006 to BR-008).
- Holidays: no meal is scheduled, nothing to skip (SUB-008).

## J3. Cook plans and confirms the day
1. Kamala publishes her weekly menu with diet tags and allergens (CAT-001) and sets her capacity (CAT-002).
2. Each morning she sees her prep list for today: dishes, counts, allergens (ORD-006).
3. She taps one button to confirm she will cook (OPS-005, BR-013).

**Exceptions**
- She is sick, or the gas has run out: she taps "I cannot cook today" before the notice time (CAT-005, BR-014). A replacement search starts (J4).
- She does not confirm in time: the order appears on the ops exceptions board (BR-042).

## J4. Replacement when a cook cannot cook
1. The cook's day is marked unavailable (CAT-005).
2. For each affected order, the system looks for a replacement: area, diet and allergens, free capacity, nearby (ASN-002, BR-017 to BR-019).
3. The customer is told who will cook and that nothing changes (NTF-003, BR-022).

**Exceptions**
- No replacement is found: the fallback applies, an alternate meal or a credit (ASN-003, BR-021).
- Ops steps in and assigns by hand, with a reason (ASN-004, OPS-003).
- Late cancellation: the cook is penalised and the amount is recorded in the ledger (BR-015).

## J5. Rider collects and delivers
1. Imran sees his route: kitchens to pick up from, then drops, in order (DLV-001, DLV-002).
2. At each kitchen he marks pickup; at each drop he marks delivery with proof (DLV-003).
3. His actions sync to the server; the screen shows what is saved and what is synced (DLV-004).
4. Box returns are recorded (DLV-006).

**Exceptions**
- No network in a basement: actions queue on the phone and sync later, in order, with original timestamps (DLV-004, BR-024).
- The office does not allow riders past reception: he hands over at reception, and records the contact and handover (DLV-005).
- Customer not available or no access: he records a reason and an attempt (DLV-008).

## J6. Late, wrong or missing food
1. The system detects a late delivery from the timestamps, or the customer raises a claim (CMP-001, BR-025, BR-039).
2. The fault table decides who was at fault from the evidence (CMP-002, BR-040).
3. The customer is compensated (BR-037) and the cost is charged to the party at fault (CMP-003, BR-041).

**Exceptions**
- Evidence is missing or conflicting: the platform bears the cost and ops reviews (BR-040).
- Ops overrides the fault with a reason, which is audited (OPS-003, BR-045).

## J7. Ops runs the day
1. Priya opens the exceptions board. At-risk orders show first (OPS-001, BR-042 to BR-044).
2. She opens one, sees the cause, and acts: reassign, call the cook, issue a credit (ASN-004, OPS-003).
3. At the end of the day she reads the summary (OPS-004).

## J8. Weekly cook payout
1. On payout day, the system totals the previous week's delivered meals per cook (POT-001, BR-033, BR-034).
2. It subtracts commission and penalties (BR-030, BR-015) and produces a statement with line items (POT-002).
3. The payout is posted to the ledger and sent to the cook (idempotently).

**Exceptions**
- A payout fails: it is retried safely and finance is alerted (POT-003).

## J9. Month-end reconciliation
1. The finance lead opens the reconciliation report (LED-005).
2. Advances, refunds, payouts, commission and compensation must tie to payments, with zero variance (NFR-009).
3. She drills from a total to the meals behind it and exports a CSV (LED-008).

## Cross-journey rules
- Every journey that touches money writes balanced ledger entries with an idempotency key (LED-001, LED-002).
- Every manual action is audited with a reason (OPS-003, PLT-004).
- Every message uses an i18n template (NTF-002).
