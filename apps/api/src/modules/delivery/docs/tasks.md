# delivery: tasks

- Module: delivery
- Prefix: DLV
- Status: draft
- Owner:
- Last updated: 2026-12-22

| ID | Task | Requirement | Phase | Status | PR |
|---|---|---|---|---|---|
| DLV-T001 | Implement DLV-001: Riders get a route with pickups from several kitchens and drops, finishing before lunch. | DLV-001 | D7 | todo | |
| DLV-T002 | Implement DLV-002: Deliveries are batched by area or office (simple clustering, no route optimiser). | DLV-002 | D7 | todo | |
| DLV-T003 | Implement DLV-003: Riders record pickup and delivery with timestamps and proof (photo, OTP or handover confirmation). | DLV-003 | D7 | todo | |
| DLV-T004 | Implement DLV-004: The rider app works offline: actions are queued, synced later, idempotent, and the screen shows what is synced. | DLV-004 | D7 | todo | |
| DLV-T005 | Implement DLV-005: Offices that block riders at reception are supported: handover point and contact are recorded. | DLV-005 | later | todo | |
| DLV-T006 | Implement DLV-006: Steel boxes are tracked: issued, returned, lost; deposit or loss fee applies. | DLV-006 | D7 | blocked: open question | |
| DLV-T007 | Implement DLV-007: The delivery window is a setting. | DLV-007 | D7 | todo | |
| DLV-T008 | Implement DLV-008: A failed delivery records a reason (customer unavailable, no access, cook late, other). | DLV-008 | D7 | todo | |

Status values: todo, in progress, done, blocked, deferred.
Phase values are development phases from the plan (D5 to D9) or `later` (after the demo).
