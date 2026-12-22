# Business rules catalogue

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

## How to read this
- Every rule has an ID (`BR-nnn`), a plain statement, the **setting key** that holds its value, and the **default** we use until the client decides.
- **No value is hard-coded.** Each setting is stored in the settings table with change history (PLT-002), takes effect from a date, and is editable by ops or finance only.
- **Default status:**
  - `Client` means the client stated it on the call.
  - `Placeholder` means we chose a value so we can build and demo. It is not a client decision and must be confirmed (see `open-questions.md`).
- Times are in Asia/Kolkata. Money is integer paise. Rules link to requirement IDs in `register.md`.

---

## 1. Time and calendar
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-001 | Lunch is delivered inside a daily window. | `delivery.window_start`, `delivery.window_end` | 12:00 and 13:00 | Placeholder | DLV-007 |
| BR-002 | Deliveries run on working days only. Holidays come from the holiday calendar. | `calendar.working_days` | Monday to Friday | Placeholder | SUB-008, PLT-005 |
| BR-003 | The customer cutoff for skip, pause and redirect is a number of hours before the window start. | `order.cutoff_hours_before_window` | 12 | Placeholder | SUB-005, ORD-002 |
| BR-004 | Orders lock at the cutoff, once a day. After the lock, customer changes follow BR-010. | `order.lock_time` | derived from BR-003 | Placeholder | ORD-002 |

## 2. Skips, pauses and late changes
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-005 | A meal skipped or paused before the cutoff is credited back in full to the customer's wallet. | `skip.credit_percent_before_cutoff` | 100 | Client (customer pays only for what they get) | SUB-006 |
| BR-006 | A meal skipped after the cutoff is not credited. | `skip.credit_percent_after_cutoff` | 0 | Placeholder | SUB-007 |
| BR-007 | Sickness exception: a customer may skip after the cutoff and still get a credit, a limited number of times per month. | `skip.sickness_exceptions_per_month` | 2 | Placeholder | SUB-007 |
| BR-008 | A sickness exception credits only a share of the price, because the cook may already have bought ingredients. | `skip.sickness_credit_percent` | 50 | Placeholder | SUB-007 |
| BR-009 | A redirect to another saved address is allowed before the cutoff, within the same delivery area. | `redirect.same_area_only` | true | Placeholder | SUB-004 |
| BR-010 | After the lock, a customer cannot change the delivery address, except through ops. | `order.post_lock_changes` | ops only | Placeholder | ORD-002 |

## 3. Cook capacity and availability
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-011 | A cook sets her own daily capacity, up to a platform maximum. The system never assigns above it. | `cook.capacity_max` | 40 | Placeholder | CAT-002, ORD-004 |
| BR-012 | Capacity is checked and reserved in one atomic step. When full, a new subscriber is offered another cook or a waitlist. | `cook.waitlist_enabled` | true | Placeholder | ORD-004, ORD-005 |
| BR-013 | A cook must confirm today's cooking by a set time. | `cook.confirm_by` | 08:00 | Placeholder | OPS-005 |
| BR-014 | A cook who is unavailable must say so by a set time to avoid a penalty. | `cook.unavailable_notice_by` | 08:00 | Placeholder | CAT-005 |
| BR-015 | A cook cancelling after the notice time is penalised. | `cook.late_cancel_penalty_paise` | 5000 | Placeholder | CAT-005, CMP-003 |
| BR-016 | Price changes apply from the next billing cycle. | `cook.price_change_effective` | next cycle | Placeholder | CAT-007 |

## 4. Replacement when a cook cannot cook
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-017 | A replacement must serve the area, match the customer's diet and allergens, and have free capacity. | (fixed rule) | n/a | Client (diet and capacity stated) | ASN-001, ASN-002 |
| BR-018 | Candidates are tried in this order: enrolled backup cooks, then other nearby cooks. | `assignment.replacement_order` | backup, then nearby | Placeholder | ASN-002, CAT-009 |
| BR-019 | Replacement search radius. | `assignment.replacement_radius_km` | 5 | Placeholder | ASN-002 |
| BR-020 | Allergens are a hard block: a replacement that conflicts is never offered, even if it means no replacement. | (fixed rule) | n/a | Placeholder | ASN-001, ORD-006 |
| BR-021 | If no replacement exists, the customer gets an alternate meal if available, otherwise a credit at the fallback rate. | `fallback.mode`, `fallback.credit_percent` | credit, 100 | Placeholder | ASN-003 |
| BR-022 | The customer is told as soon as a replacement is found or the fallback applies. | `notify.on_reassign` | true | Client (customer must still eat) | NTF-003 |

## 5. Delivery
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-023 | A delivery needs proof: a photo, an OTP, or a handover confirmation at reception. | `delivery.proof_required` | true | Placeholder | DLV-003, DLV-005 |
| BR-024 | Offline actions are accepted when they reach the server in order and with their original timestamps, however late. | `delivery.offline_max_hours` | 12 | Placeholder | DLV-004 |
| BR-025 | A delivery is "on time" if delivered by the end of the window plus a grace period. | `delivery.grace_minutes` | 10 | Placeholder | CMP-001 |
| BR-026 | Steel boxes carry a deposit. A box not returned within a number of days is charged as lost. | `box.deposit_paise`, `box.lost_after_days` | 30000 and 7 | Placeholder | DLV-006 |

## 6. Money
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-027 | All amounts are integer paise. | (fixed rule) | n/a | Our standard | LED-006 |
| BR-028 | Rounding: round half up at line level, in paise. The rounding remainder goes to the platform account so entries always balance. | `money.rounding` | half up | Placeholder | LED-006 |
| BR-029 | The customer's advance is a liability. It becomes revenue only when a meal is delivered. | (fixed rule) | n/a | Placeholder | LED-003 |
| BR-030 | The platform's commission is a percentage of the meal price, charged on delivered meals. | `commission.rate_bps` | 1000 (10%) | Placeholder, value not given | LED-004 |
| BR-031 | Refunds and credits go to the customer's wallet first. Wallet credit is used against the next billing cycle. | `refund.destination` | wallet | Placeholder | PAY-003, PAY-004 |
| BR-032 | Wallet credit does not expire. | `wallet.expiry_days` | none | Placeholder | PAY-004 |
| BR-033 | Cooks are paid once a week for delivered meals, minus commission and penalties. | `payout.weekday` | Monday | Client (weekly) | POT-001, POT-004 |
| BR-034 | A payout covers the previous calendar week (Monday to Sunday) so every meal falls in exactly one payout. | `payout.period` | Monday to Sunday | Placeholder | POT-001 |
| BR-035 | Ledger entries are never edited or deleted. A mistake is corrected with a reversing entry and a reason. | (fixed rule) | n/a | Client (books must tally) | LED-001, LED-007 |
| BR-036 | Every posting has an idempotency key. The same event posted twice has no second effect. | (fixed rule) | n/a | Our standard | LED-002 |

## 7. Compensation and fault
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-037 | Compensation is a share of the meal price, by case. | `compensation.late_30_percent`, `.late_60_percent`, `.wrong_percent`, `.missing_percent` | 25, 50, 100, 100 | Placeholder | CMP-001, CMP-004 |
| BR-038 | "Late" is measured from the end of the delivery window, after the grace period (BR-025). | `compensation.late_thresholds_min` | 30 and 60 | Placeholder | CMP-001 |
| BR-039 | A customer must claim within a set time after the window. Automatic detection does not need a claim. | `compensation.claim_window_hours` | 3 | Placeholder | CMP-005 |
| BR-040 | Fault is decided from timestamps and proof by this table, and ops can override with a reason. | (see table below) | n/a | Client (fair, evidence-based) | CMP-002 |
| BR-041 | The compensation is paid to the customer by the platform, then charged to the party at fault: deducted from the cook's payout or the rider's pay, or absorbed by the platform. | (fixed rule) | n/a | Client (whoever made the mistake bears the cost) | CMP-003 |

**Fault table (BR-040, draft).** The first matching row decides.

| Evidence | Fault |
|---|---|
| Cook confirmed late or marked ready after the pickup deadline | Cook |
| Food was ready on time, pickup scan is later than the pickup deadline | Rider |
| Pickup was on time, delivery is later than the window | Rider |
| Wrong dish, missing item or allergen mismatch at pickup check | Cook |
| Customer unavailable or no access, with rider attempts recorded | Customer (no compensation) |
| Cook cancelled and no replacement was found | Platform |
| Evidence missing or conflicting | Platform (ops reviews) |

## 8. Alerts and ops
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-042 | An order is "at risk" if the cook has not confirmed by the confirm time. | `ops.cook_confirm_by` | 08:00 | Placeholder | OPS-001, OPS-005 |
| BR-043 | An order is "at risk" if pickup is not recorded a set time after the pickup deadline. | `ops.pickup_late_minutes` | 15 | Placeholder | OPS-001 |
| BR-044 | An order is "at risk" if delivery is not recorded a set time after the window end. | `ops.delivery_late_minutes` | 10 | Placeholder | OPS-001 |
| BR-045 | Manual overrides need a reason and are written to the audit log. | (fixed rule) | n/a | Our standard | OPS-003, PLT-004 |
| BR-046 | Refunds or credits above a threshold need a second approver. | `support.approval_threshold_paise` | 50000 | Placeholder | SUP-002 |

## 9. Growth (deferred, listed so the model leaves room)
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-047 | A free trial can be used once per person, matched by phone, device, address and payment instrument. | `trial.max_per_person` | 1 | Client (abuse seen in the pilot) | GRW-001 |
| BR-048 | A free trial covers a set number of meals. | `trial.meals` | 1 | Placeholder | GRW-001 |
| BR-049 | A referral reward is not yet defined. | `referral.reward_paise` | none | Open | GRW-002 |

## 10. Platform and privacy
| ID | Rule | Setting key | Default | Status | Reqs |
|---|---|---|---|---|---|
| BR-050 | Allergy and address data is visible only to roles that need it and is masked in lists. | (fixed rule) | n/a | Our standard | CUS-004 |
| BR-051 | Personal data is kept only as long as needed. | `privacy.retention_months` | 24 | Placeholder | CUS-005 |
| BR-052 | The demo clock can set any time, but only in non-production environments. | `clock.mode` | real | Our standard | PLT-001 |

---

## Summary
| Group | Count |
|---|---|
| Rules | 52 |
| Driven by a setting | 42 |
| Fixed rules or rule tables (no single value) | 10 |
| Default status: Placeholder (to confirm with the client) | 38 |
| Default status: Client-stated | 8 |
| Default status: Our standard | 5 |
| Default status: Open (no default) | 1 |

Every requirement ID referenced here exists in `register.md`.
