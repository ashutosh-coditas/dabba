# Personas

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

The names are fictional and the details are inferred from the discovery call. They are working assumptions to be validated with real cooks, riders and customers (see `open-questions.md`).

## Customer: Neha, office worker
- **Who:** 27, works in an IT park, eats lunch at her desk. Wants home-style food without thinking about it.
- **Context:** Phone only, in short gaps between meetings. Pays by UPI.
- **Goals:** Lunch arrives on time, tastes like home, no daily decisions. Skip a day or pause for a holiday in seconds.
- **Fears:** Paying for food she did not get. Being served something she is allergic to. Finding out at 1 pm that lunch is not coming.
- **Needs from the product:** Today's meal and the cutoff countdown on the first screen. One-tap skip. A visible wallet that shows credits and why. A clear message the moment something changes.
- **Reqs:** SUB-001 to SUB-006, CUS-001, CUS-002, NTF-003.

## Customer: the flat or family (shared subscription)
- **Who:** Three flatmates, or a family, sharing one subscription.
- **Goals:** One person pays; each member can skip their own meal.
- **Fears:** Arguments about who skipped what and who is owed a credit.
- **Reqs:** CUS-003, SUB-009.

## Cook: Kamala, home cook
- **Who:** 52, cooks well, not comfortable with apps. Prefers Hindi or her regional language. Hands are often busy or wet.
- **Context:** Low-end Android phone, patchy data. Buys vegetables early in the morning.
- **Goals:** Predictable orders, never more than she can cook, paid on time every week, free to set her own prices.
- **Fears:** Being given more orders than she can handle (two cooks left the pilot over this). Customers cancelling after she bought the vegetables. Unclear deductions from her pay.
- **Needs from the product:** Very few screens. Big buttons and icons. A prep list for today with allergens in colour and icon. One tap to confirm cooking. An earnings statement she can understand.
- **Reqs:** CAT-001 to CAT-005, OPS-005, POT-001, POT-002.

## Rider: Imran, delivery rider
- **Who:** 29, rides a two-wheeler, collects from several kitchens and delivers to offices before lunch.
- **Context:** One hand on the phone, bright sun, basements with no signal. Some offices do not let him past reception.
- **Goals:** A clear route, fast taps, and certainty that what he marked has been recorded.
- **Fears:** The app freezing in a dead zone. Being blamed for a delay that was the kitchen's fault. Losing a steel box.
- **Needs from the product:** An offline-first app with large targets and high contrast. A visible "saved on phone / synced" state. Timestamps and proof that protect him in a dispute.
- **Reqs:** DLV-001 to DLV-008, CMP-002.

## Ops: Priya, operations team member
- **Who:** One of three people who run the day. Currently uses WhatsApp groups and spreadsheets.
- **Goals:** Know about a problem before the customer calls. Fix it fast (replace a cook, reassign a delivery, issue a refund) without losing the trail.
- **Fears:** Missing a silent failure. Inconsistent decisions between team members.
- **Needs from the product:** An exceptions board with the at-risk orders first. Bulk actions and filters. Every override needs a reason and is logged.
- **Reqs:** OPS-001 to OPS-005, ASN-004, SUP-001.

## Finance: the finance lead
- **Who:** Responsible for the monthly close. Last month the books were off.
- **Goals:** Every rupee reconciled: advances, refunds, cook payouts, commission, compensation.
- **Fears:** A variance she cannot explain. Entries that can be edited without a trace.
- **Needs from the product:** An append-only ledger, a month-end reconciliation report, drill-down from a total to the meals behind it, and CSV export.
- **Reqs:** LED-001 to LED-008, PAY-001 to PAY-005, POT-001 to POT-004.

## Stakeholder (not a daily user): the founder
- **Goals:** A launch-ready product that honours the poster promise, with the flexibility customers expect and fair outcomes when things go wrong.
- **Needs:** A demo that shows the promise holding up, including a bad day.
