# assignment: design

- Module: assignment
- Prefix: ASN
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Responsibilities and boundaries
Chooses which cook serves an order and finds a replacement when a cook is unavailable.

## Replacement algorithm (rule-based and explainable)
1. Candidates: backup cooks first, then nearby cooks, within the radius (BR-018, BR-019).
2. Filter: serves the area, diet and allergens compatible (hard block, BR-020), free capacity.
3. Rank: distance, then remaining capacity. Reserve capacity atomically.
4. If none: apply the fallback (BR-021). Record the attempt and the reason.

## Output
An `assignment` row (original or replacement) and a notification event. Every decision stores why, so ops can read it.

## Failure modes
Capacity lost between filter and reserve: try the next candidate. Ops overrides are audited.
