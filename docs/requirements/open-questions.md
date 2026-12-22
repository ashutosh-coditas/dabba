# Open questions for the client

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

## How to use this
- Questions for the **next discovery call**. The first call dropped before pricing, delivery detail and timeline.
- **Priority:** P1 = must be answered before launch design is frozen. P2 = needed before launch. P3 = can wait.
- **Our default** is what the build uses until the client answers (see `business-rules.md`). None of these block the internal demo.
- When a question is answered, record the answer and date here, update the rule or requirement, and mark it `Answered`.

---

## A. Scope and scale (ask Aniruddha first)
| ID | Question | Pri | Owner | Our default | Links | Status |
|---|---|---|---|---|---|---|
| Q-001 | What is the real launch target: 15 cooks or 50, and 2,000 subscribers? (2,000 over 15 cooks is about 133 meals per cook per day.) | P1 | Aniruddha, Rahul | Design for 50 cooks and 2,000 subscribers | NFR-002, NFR-003, BR-011 | Open |
| Q-002 | Which cities, areas and launch date? Is there a hard deadline? | P1 | Aniruddha | One city, one area for the pilot | CAT-004 | Open |
| Q-003 | Must all four apps exist at launch, or can the cook side start as WhatsApp plus a simple app? | P1 | Aniruddha, Rahul | Four web apps (PWAs), cook app kept very simple | IDN-002 | Open |
| Q-004 | Budget, team size and who maintains the system after launch? | P2 | Aniruddha | Not assumed | none | Open |
| Q-005 | Is there data from the pilot (WhatsApp groups, spreadsheets) to import? | P3 | Rahul, Shatakshi | No import; generated seed data only | PLT-006 | Open |

## B. Customer promise and rules (Aniruddha, Rahul)
| ID | Question | Pri | Owner | Our default | Links | Status |
|---|---|---|---|---|---|---|
| Q-006 | What exactly does "guaranteed lunch" mean: the delivery window, the on-time target, and what happens on a miss? | P1 | Aniruddha | Window 12:00 to 13:00; replace, else credit in full | BR-001, BR-021, ASN-003 | Open |
| Q-007 | What is the cutoff for skip, pause and redirect? Fixed time the night before, or hours before lunch? | P1 | Aniruddha, Rahul | 12 hours before the window | BR-003, SUB-005 | Open |
| Q-008 | After the cutoff, who pays for ingredients already bought: the customer, the cook or the platform? | P1 | Aniruddha, Rahul | Customer pays, except 2 sickness exceptions a month at 50% credit | BR-006 to BR-008, SUB-007 | Open |
| Q-009 | What happens when a customer cancels the subscription mid-month? Refund of the unused balance, a fee, or credit only? | P2 | Aniruddha, Shatakshi | Unused balance goes to wallet credit | SUB-010, BR-031 | Open |
| Q-010 | Shared subscriptions: who pays, who can skip, and can members have different diets? | P2 | Aniruddha | Owner pays; members skip their own meal; diet per member | CUS-003, SUB-009 | Open |
| Q-011 | Are allergies a hard block or a warning shown to the customer? | P1 | Aniruddha | Hard block in matching | BR-020, CUS-002 | Open |
| Q-012 | Is the free trial one meal or several, and who bears the cost? | P2 | Aniruddha, Shatakshi | One meal, one per person | BR-047, BR-048 | Open |
| Q-013 | What is the referral reward, and who pays for it? | P3 | Aniruddha | Deferred | BR-049, GRW-002 | Open |

## C. Cooks (Rahul)
| ID | Question | Pri | Owner | Our default | Links | Status |
|---|---|---|---|---|---|---|
| Q-014 | When must a cook publish the weekly menu, and can she change it after publishing? | P2 | Rahul | Publish by the previous Friday; changes only for unsold days | CAT-006 | Open |
| Q-015 | What is the cook's maximum daily capacity, and how is it verified? | P1 | Rahul | Cook sets it up to 40 | BR-011 | Open |
| Q-016 | Is there a penalty when a cook cancels late, and how much? | P2 | Rahul | Rs 50 if after 08:00 | BR-014, BR-015 | Open |
| Q-017 | Do we keep a pool of backup cooks? How many, and are they paid to be on standby? | P1 | Rahul, Aniruddha | At least 3 backup cooks per area, unpaid | BR-018, CAT-009 | Open |
| Q-018 | How are cooks onboarded and verified (KYC, FSSAI, kitchen visit)? | P2 | Rahul | Basic fields now; verification process to be defined | CAT-008 | Open |
| Q-019 | How are new cooks given orders fairly alongside good cooks? | P3 | Aniruddha | Deferred | ASN-005, ASN-006 | Open |

## D. Delivery (Mitul)
| ID | Question | Pri | Owner | Our default | Links | Status |
|---|---|---|---|---|---|---|
| Q-020 | How many riders, and how many deliveries per rider? Employees or gig workers? | P2 | Mitul | 20 deliveries per rider on a route | DLV-001, DLV-002 | Open |
| Q-021 | Steel boxes: how many exist, what is the loss rate today, and what deposit or fee is acceptable? | P2 | Mitul | Rs 300 deposit; lost after 7 days | BR-026, DLV-006 | Open |
| Q-022 | Which offices block riders at reception, and how should handover work (contact person, locker, OTP)? | P2 | Mitul | Record handover point and contact per address | DLV-005, CUS-001 | Open |
| Q-023 | How is proof of delivery done today? Is a photo acceptable? | P2 | Mitul | Photo, OTP or reception handover | BR-023, DLV-003 | Open |
| Q-024 | Which riders' phones (Android or iPhone, model range) and is mobile data supplied? | P2 | Mitul | Android; mid-range | NFR-004, NFR-005 | Open |
| Q-025 | Which IT parks and basements have no network, and for how long? | P3 | Mitul | Up to 12 hours offline | BR-024 | Open |

## E. Money, tax and finance (Shatakshi)
| ID | Question | Pri | Owner | Our default | Links | Status |
|---|---|---|---|---|---|---|
| Q-026 | What is the commission, per meal or percentage, and does it differ by cook? | P1 | Aniruddha, Shatakshi | 10% for everyone (placeholder) | BR-030, LED-004 | Open |
| Q-027 | What is the typical price range of a meal? | P2 | Aniruddha | Rs 80 to Rs 200 for seed data | CAT-003 | Open |
| Q-028 | How do advance payments flow: which bank or nodal account, which payment gateway, and which payment methods (UPI, cards, autopay)? | P1 | Shatakshi | Fake gateway in the demo; UPI first later | PAY-001, PAY-003 | Open |
| Q-029 | How should compensation amounts work for late, wrong and missing food? | P1 | Aniruddha | 25% or 50% for late, 100% for wrong or missing | BR-037, CMP-004 | Open |
| Q-030 | Rider-versus-kitchen blame: who has the final say in a dispute? | P2 | Rahul, Aniruddha | Fault table decides; ops can override with a reason | BR-040, CMP-002 | Open |
| Q-031 | GST on commission, TDS on cook payouts, and invoicing: what applies and who handles it? | P1 | Shatakshi | Not implemented; ledger leaves room | POT-005, LED-005 | Open |
| Q-032 | Which accounting software and what month-end report format does finance need? | P2 | Shatakshi | CSV export of the ledger and a reconciliation report | LED-005, LED-008 | Open |
| Q-033 | Payout cycle: which weekday, and what is the cut-off for the week? | P2 | Shatakshi | Monday, covering the previous Monday to Sunday | BR-033, BR-034 | Open |
| Q-034 | Does wallet credit expire? | P3 | Shatakshi | No expiry | BR-032 | Open |
| Q-035 | Above what amount should a refund need a second approval? | P3 | Shatakshi | Rs 500 | BR-046 | Open |

## F. Operations (Rahul)
| ID | Question | Pri | Owner | Our default | Links | Status |
|---|---|---|---|---|---|---|
| Q-036 | What counts as "a problem before the customer calls"? Which signals and thresholds? | P1 | Rahul | Cook unconfirmed by 08:00; pickup 15 min late; delivery 10 min late | BR-042 to BR-044, OPS-001 | Open |
| Q-037 | Which WhatsApp groups and workflows stay outside the product? | P3 | Rahul | All daily operations move into the product | NTF-001 | Open |
| Q-038 | Who staffs ops and in which hours? | P3 | Rahul | Three people, 07:00 to 15:00 | OPS-001 | Open |

## G. Legal, privacy and brand
| ID | Question | Pri | Owner | Our default | Links | Status |
|---|---|---|---|---|---|---|
| Q-039 | FSSAI licensing: who is the food business operator, the platform or each cook? | P1 | Aniruddha | Not assumed | CAT-008 | Open |
| Q-040 | Who owns liability for a food-safety incident, and what do the cook and rider agreements say? | P1 | Aniruddha | Not assumed | none | Open |
| Q-041 | Does the client have an existing brand, logo and colours, or is Dabba's look ours to define? | P3 | Aniruddha | Ours to define (warm palette) | NFR-005 | Open |
| Q-042 | Which languages beyond English and Hindi, and which regional languages for cooks? | P3 | Aniruddha | English now, Hindi next | NFR-008 | Open |

---

## Summary
| Group | Count |
|---|---|
| Questions | 42 |
| P1 / P2 / P3 | 16 / 16 / 10 |
| Primary owner: Aniruddha / Rahul / Mitul / Shatakshi | 20 / 10 / 6 / 6 |

All requirement and rule IDs linked above exist. Each of the 9 open requirements in `register.md` has at least one question here.

**Suggested order for the call:** Q-001, Q-006, Q-007, Q-008 (scale and the promise), then Q-026, Q-028, Q-029, Q-031 (money), then Q-017 and Q-036 (fallback and alerts).
