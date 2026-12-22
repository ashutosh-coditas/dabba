# delivery: design

- Module: delivery
- Prefix: DLV
- Status: draft
- Owner:
- Last updated: 2026-12-22

## Responsibilities and boundaries
Owns routes, stops, proof of delivery, boxes and the rider sync endpoint.

## Offline sync
The rider app writes each action to a local outbox with a client action id and client timestamp. `POST /delivery/sync` accepts a batch in order. The server applies each action once (unique client action id), records both timestamps, and returns per-action results. Late actions are accepted up to `delivery.offline_max_hours`.

## Routing
Simple clustering by area or office, ordered by pickup then drop. No optimiser.

## Proof of delivery
Photo, OTP or reception handover (BR-023). Failed attempts record a reason.

## Failure modes
Duplicate or reordered batches are safe. A stop for an order already cancelled returns a clear result and does not break the batch.
