# ADR-0006: Business rules are settings, not code

- Status: accepted
- Date: 2026-12-22

## Context
The client has not decided cutoffs, commission, compensation and thresholds, and will change them. Hard-coded values would mean redeploys and hidden policy in code.

## Decision
Every business value lives in the settings store, keyed (for example `order.cutoff_hours_before_window`), with an effective-from date, a reason and history. Code reads settings through the platform module. The catalogue is `docs/requirements/business-rules.md`. Fixed rules (for example allergens are a hard block) stay in code and are documented.

## Consequences
- Client answers change data, not code.
- Changes are auditable and can take effect on a date.
- Settings need validation and careful defaults; placeholders are marked until confirmed.
