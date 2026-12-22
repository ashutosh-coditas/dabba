# Requirements register

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22
- Source: discovery call (first call, incomplete) plus our analysis. The raw transcript is not stored in this repo.

## How to read this
- **ID:** `<PREFIX>-nnn`, prefix per module (see `docs/README.md`). IDs are never reused or renumbered.
- **MoSCoW:** priority for launch. M = Must, S = Should, C = Could, W = Won't (deferred).
- **Demo:** `Y` = shown in the internal demo (see `docs/product/demo-scope.md`).
- **Source:** `Call hh:mm:ss (name)` is a line in the discovery call. `Analysis` means we inferred it (a hidden requirement the client did not state).
- **Status:**
  - `Confirmed`: the client said it, or our team decided it (source says which).
  - `Assumed`: our inference or a default we chose. Revisit with the client.
  - `Open`: a decision is needed from the client (see `open-questions.md`).
- Values (cutoffs, rates, thresholds) live in `business-rules.md` and are settings, never code.

---

## identity (IDN)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| IDN-001 | Customers, cooks and riders sign in with a phone number and OTP (fake OTP in local mode). | M | Y | Analysis | Assumed |
| IDN-002 | Five roles with role-based access: customer, cook, rider, ops, finance. Every endpoint checks the role. | M | Y | Call 00:04:37 (Aniruddha) | Confirmed |
| IDN-003 | Ops and finance staff sign in with email and password. | S | Y | Analysis | Assumed |
| IDN-004 | Per-user language preference (English now, Hindi later). | S | N | Team decision (17 Dec) | Confirmed |
| IDN-005 | Riders on shared phones can switch users safely; sessions expire. | C | N | Analysis | Assumed |

## catalog (CAT)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| CAT-001 | A cook publishes a weekly menu: dishes with diet tags and allergens. | M | Y | Call 00:01:51 (Rahul) | Confirmed |
| CAT-002 | A cook sets her daily meal capacity. The platform never assigns more than that. | M | Y | Call 00:01:51 (Rahul) | Confirmed |
| CAT-003 | A cook sets her own prices. The platform does not control them. | M | Y | Call 00:02:27 (Aniruddha) | Confirmed |
| CAT-004 | Customers find cooks that serve their delivery area. | M | Y | Call 00:00:44 (Aniruddha) | Confirmed |
| CAT-005 | A cook can mark a day unavailable (sick, gas finished, festival), which triggers replacement. | M | Y | Call 00:02:14 (Rahul) | Confirmed |
| CAT-006 | Menu publishing deadline and rules for changing a published menu. | S | N | Analysis | Open |
| CAT-007 | A price change applies from the next billing cycle, not to meals already paid for. | S | N | Analysis | Assumed |
| CAT-008 | Cook onboarding with KYC and FSSAI fields; status pending, active or suspended. | S | N | Analysis | Assumed |
| CAT-009 | Ops can enrol a cook as a backup cook (used for replacement). | M | Y | Call 00:02:14 (Rahul) | Assumed |

## customers (CUS)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| CUS-001 | Customers manage delivery addresses (home, office) with a handover note. | M | Y | Call 00:00:44 (Aniruddha) | Confirmed |
| CUS-002 | Customers set diet (veg, Jain, no onion or garlic) and allergens (for example peanut). | M | Y | Call 00:01:29 (Aniruddha) | Confirmed |
| CUS-003 | One subscription can have several members (flatmates, family) with one paying owner. | S | N | Call 00:01:29 (Aniruddha) | Confirmed |
| CUS-004 | Allergy and address data is sensitive: access is role-restricted and masked in ops views unless needed. | M | Y | Analysis | Assumed |
| CUS-005 | Customers can export and delete their personal data. | C | N | Analysis | Assumed |

## subscriptions (SUB)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| SUB-001 | A customer subscribes monthly to a cook's plan and pays in advance. | M | Y | Call 00:00:44 (Aniruddha) | Confirmed |
| SUB-002 | A customer can skip a day before the cutoff. | M | Y | Call 00:00:44 (Aniruddha) | Confirmed |
| SUB-003 | A customer can pause for a date range (for example holidays) before the cutoff. | M | Y | Call 00:00:44 (Aniruddha) | Confirmed |
| SUB-004 | A customer can redirect one day's delivery to another saved address before the cutoff. | S | N | Call 00:00:44 (Aniruddha) | Confirmed |
| SUB-005 | The cutoff is a setting, not a constant. | M | Y | Call 00:01:09 (Aniruddha) | Confirmed |
| SUB-006 | A meal skipped before the cutoff is credited back; the customer pays only for meals delivered. | M | Y | Call 00:01:19 (Aniruddha) | Confirmed |
| SUB-007 | A skip after the cutoff is not refunded by default, except a limited number of sickness exceptions per month. | S | N | Call 00:01:09, 00:01:17 | Open |
| SUB-008 | Plans follow a working-day calendar; no orders on holidays. | M | Y | Call 00:02:04 (Aniruddha) | Confirmed |
| SUB-009 | Members of a shared subscription can skip their own meal; only the owner can pause or cancel the whole subscription. | S | N | Analysis | Assumed |
| SUB-010 | Cancelling a subscription refunds the unused balance according to policy. | S | N | Analysis | Open |

## meal-orders (ORD)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| ORD-001 | Daily meal orders are generated from active subscriptions, taking skips, pauses and holidays into account. | M | Y | Analysis | Assumed |
| ORD-002 | Orders lock at the daily cutoff; after locking, customer changes follow SUB-007. | M | Y | Call 00:01:06 (Rahul) | Confirmed |
| ORD-003 | A meal order moves through defined states: scheduled, locked, cooking, picked up, delivered, failed, skipped, cancelled. | M | Y | Analysis | Assumed |
| ORD-004 | Capacity per cook per day is enforced atomically, so concurrent bookings cannot exceed it. | M | Y | Call 00:01:51 (Rahul) | Confirmed |
| ORD-005 | When a cook is full, new subscribers go to a waitlist or another cook. | M | Y | Call 00:01:51 (Rahul) | Assumed |
| ORD-006 | Each order keeps a snapshot of diet and allergens at lock time. | M | Y | Analysis | Assumed |

## assignment (ASN)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| ASN-001 | Matching considers delivery area, diet and allergens, and cook capacity. | M | Y | Call 00:01:29, 00:01:51 | Confirmed |
| ASN-002 | If a cook cannot cook, the system finds a replacement (capacity, diet, distance) and notifies the customer. | M | Y | Call 00:02:14, 00:02:27 | Confirmed |
| ASN-003 | If no replacement exists, the fallback policy applies (alternate meal, credit or refund). | M | Y | Call 00:02:14 | Open |
| ASN-004 | Ops can override any assignment manually, with a reason. | M | Y | Call 00:04:08 (Rahul) | Assumed |
| ASN-005 | New cooks get a visibility boost so they are not starved of orders. | W | N | Call 00:03:53 (Aniruddha) | Confirmed |
| ASN-006 | Ratings influence how many orders a cook receives. | W | N | Call 00:03:53 (Aniruddha) | Confirmed |

## delivery (DLV)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| DLV-001 | Riders get a route with pickups from several kitchens and drops, finishing before lunch. | M | Y | Call 00:02:44 (Mitul) | Confirmed |
| DLV-002 | Deliveries are batched by area or office (simple clustering, no route optimiser). | S | Y | Analysis | Assumed |
| DLV-003 | Riders record pickup and delivery with timestamps and proof (photo, OTP or handover confirmation). | M | Y | Call 00:03:49 (Mitul) | Assumed |
| DLV-004 | The rider app works offline: actions are queued, synced later, idempotent, and the screen shows what is synced. | M | Y | Call 00:03:12 (Mitul) | Confirmed |
| DLV-005 | Offices that block riders at reception are supported: handover point and contact are recorded. | S | N | Call 00:02:44 (Mitul) | Confirmed |
| DLV-006 | Steel boxes are tracked: issued, returned, lost; deposit or loss fee applies. | S | Y | Call 00:02:44 (Mitul) | Open |
| DLV-007 | The delivery window is a setting. | M | Y | Call 00:02:04, 00:02:44 | Assumed |
| DLV-008 | A failed delivery records a reason (customer unavailable, no access, cook late, other). | M | Y | Call 00:03:49 (Mitul) | Assumed |

## ledger (LED)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| LED-001 | All money movements are recorded in an append-only, double-entry ledger; every posting balances. | M | Y | Call 00:04:17 (Shatakshi) | Confirmed |
| LED-002 | Every posting carries an idempotency key, so a retry has no effect. | M | Y | Call 00:04:17 (Shatakshi) | Assumed |
| LED-003 | An advance payment is held as a liability and recognised per delivered meal. | M | Y | Call 00:01:19 (Aniruddha) | Assumed |
| LED-004 | Commission per meal is computed from a setting. | M | Y | Call 00:03:21 (Aniruddha) | Confirmed |
| LED-005 | A month-end reconciliation report ties advances, refunds, payouts and commission to payments. | M | Y | Call 00:04:17 (Shatakshi) | Confirmed |
| LED-006 | Amounts are integer paise with a defined rounding rule. | M | Y | Analysis | Assumed |
| LED-007 | Mistakes are corrected with reversing entries; manual adjustments need a reason and are audited. | M | Y | Analysis | Assumed |
| LED-008 | Finance can export ledger and reconciliation data as CSV. | S | Y | Call 00:04:17 (Shatakshi) | Assumed |

## payments (PAY)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| PAY-001 | Collect the monthly advance through a payment gateway (UPI first). Local mode uses a fake provider. | M | Y | Call 00:00:44 (Aniruddha) | Assumed |
| PAY-002 | Gateway webhooks are signature-verified and deduplicated. | M | Y | Analysis | Assumed |
| PAY-003 | Refunds go to a wallet credit by default; refund to the original payment method is a policy option. | S | Y | Call 00:01:19 (Aniruddha) | Open |
| PAY-004 | Wallet credit is applied to the next billing cycle. | S | Y | Analysis | Assumed |
| PAY-005 | Gateway settlement reports are reconciled with the ledger. | S | N | Call 00:04:17 (Shatakshi) | Assumed |

## payouts (POT)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| POT-001 | Cooks are paid weekly: delivered meals at the cook's price, minus commission and penalties. | M | Y | Call 00:02:27 (Aniruddha) | Confirmed |
| POT-002 | Each payout has a statement with line items per meal. | M | Y | Call 00:04:17 (Shatakshi) | Assumed |
| POT-003 | A failed payout is retried safely (idempotent) and flagged to finance. | S | N | Analysis | Assumed |
| POT-004 | The payout day and cycle are settings. | M | Y | Call 00:02:27 (Aniruddha) | Assumed |
| POT-005 | GST and TDS treatment on payouts. | C | N | Analysis | Open |

## compensation (CMP)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| CMP-001 | A customer is compensated when food is late, wrong or missing. | M | Y | Call 00:03:36 (Aniruddha) | Confirmed |
| CMP-002 | Fault is attributed (cook, rider, platform, customer) by a rule table using timestamps and proof. Ops can override. | M | Y | Call 00:03:49 (Mitul) | Confirmed |
| CMP-003 | The cost is borne by the party at fault and posted to the ledger accordingly. | M | Y | Call 00:03:36 (Aniruddha) | Confirmed |
| CMP-004 | Compensation amounts by case (late, wrong, missing) are settings. | M | Y | Call 00:03:36 (Aniruddha) | Open |
| CMP-005 | Claims have a time window. | S | N | Analysis | Assumed |

## notifications (NTF)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| NTF-001 | Notifications go through a port with adapters: dev inbox (local), WhatsApp, SMS, push. | M | Y | Call 00:04:08 (Rahul) | Assumed |
| NTF-002 | Messages use i18n templates. | M | Y | Team decision (17 Dec) | Confirmed |
| NTF-003 | Events notified: skip confirmed, cook cancelled and replaced, out for delivery, delivered, compensation issued. | M | Y | Analysis | Assumed |
| NTF-004 | Users can set notification preferences and quiet hours. | C | N | Analysis | Assumed |

## support (SUP)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| SUP-001 | Complaints are logged with a category and linked to a meal order. | S | N | Call 00:04:08 (Rahul) | Assumed |
| SUP-002 | Refunds and credits above a threshold need approval. | S | N | Analysis | Assumed |
| SUP-003 | Ops can view the app as a customer, with every use audited. | C | N | Analysis | Assumed |

## ops (OPS)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| OPS-001 | An exceptions board shows at-risk orders (cook not confirmed, pickup or delivery late) before customers call. | M | Y | Call 00:04:08 (Rahul) | Confirmed |
| OPS-002 | Alert thresholds are settings. | M | Y | Call 00:04:08 (Rahul) | Assumed |
| OPS-003 | Manual overrides (reassign, refund, adjust) require a reason and are written to the audit log. | M | Y | Analysis | Assumed |
| OPS-004 | A daily summary: orders, on-time rate, cancellations, replacements, claims. | S | Y | Call 00:04:08 (Rahul) | Assumed |
| OPS-005 | Cooks must confirm today's cooking by a set time; unconfirmed cooks appear on the board. | M | Y | Call 00:02:14 (Rahul) | Assumed |

## growth (GRW), deferred
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| GRW-001 | A free trial can be used once per person (de-duplicated by phone, device, address and payment instrument). | S | N | Call 00:03:21, 00:03:33 | Confirmed |
| GRW-002 | A referral reward for bringing a friend. Design not decided. | C | N | Call 00:03:21 (Aniruddha) | Open |
| GRW-003 | Suspected trial or referral abuse goes to a review queue. | C | N | Call 00:03:33 (Shatakshi) | Assumed |

## platform (PLT)
| ID | Requirement | MoSCoW | Demo | Source | Status |
|---|---|---|---|---|---|
| PLT-001 | An injectable clock; the demo clock can be moved to any time. | M | Y | Analysis | Assumed |
| PLT-002 | A settings store holds every business value, with change history. | M | Y | Call 00:01:09, 00:03:21 | Assumed |
| PLT-003 | A reusable idempotency helper for commands and webhooks. | M | Y | Analysis | Assumed |
| PLT-004 | An audit log for privileged and manual actions. | M | Y | Analysis | Assumed |
| PLT-005 | A holiday and working-day calendar. | M | Y | Call 00:02:04 (Aniruddha) | Assumed |
| PLT-006 | A seed and simulation generator (cooks, customers, a month of history). | M | Y | Analysis | Assumed |
| PLT-007 | Feature flags for unfinished work. | C | N | Analysis | Assumed |

---

## Non-functional requirements (NFR)
All targets below are proposals to be agreed with the client. They apply to a production deployment; the local demo only needs to show the behaviour.

| ID | Requirement | Target | Status |
|---|---|---|---|
| NFR-001 | Availability around the lunch rush (09:00 to 14:00 IST on working days) | 99.5% | Assumed |
| NFR-002 | API response time at 2,000 subscribers | p95 under 500 ms | Assumed |
| NFR-003 | Daily lock and order generation for 2,000 orders | under 60 seconds | Assumed |
| NFR-004 | Rider app offline operation | at least 8 hours of queued actions, no data loss | Assumed |
| NFR-005 | Accessibility and usability | WCAG AA contrast, tap targets of at least 44 px, works on low-end Android | Assumed |
| NFR-006 | Privacy | Allergy and address data restricted by role; consent captured; DPDP-aligned | Assumed |
| NFR-007 | Time handling | Store UTC; evaluate business rules in Asia/Kolkata | Confirmed (our standard) |
| NFR-008 | Language | English now; Hindi next; all strings externalised | Confirmed (team decision, 17 Dec) |
| NFR-009 | Money correctness | Zero reconciliation variance on generated month-end data | Confirmed |
| NFR-010 | Third-party cost | Cost per order (messages, maps, gateway) is tracked | Assumed |

## Summary
Counts cover the 94 functional requirements (NFRs are listed separately above).

| Group | Count |
|---|---|
| Functional requirements | 94 |
| Must / Should / Could / Won't | 61 / 23 / 8 / 2 |
| In the internal demo | 68 (all 61 Musts are in the demo) |
| Status: Confirmed / Assumed / Open | 36 / 49 / 9 |

Open items: CAT-006, SUB-007, SUB-010, ASN-003, DLV-006, PAY-003, POT-005, CMP-004, GRW-002.
