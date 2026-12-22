# ADR-0004: PWA first, with an offline-first rider app

- Status: accepted
- Date: 2026-12-22

## Context
The client accepted a PWA for launch. Riders work in basements with no network and the app must never lose what they marked. Cooks and customers need no app-store step.

## Decision
Build four Next.js PWAs. The rider app is offline-first: actions go to a local outbox (IndexedDB), carry a client action id and timestamp, sync later in order, and the server applies each action once. The screen always shows saved versus synced. Native apps are out of scope for launch.

## Consequences
- Fast to share and update; no store review.
- Background sync and some device features are weaker on iOS, so the rider app targets Android (to confirm in Q-024).
- If PWA limits bite, the rider app can move to Expo (React Native) and reuse the TypeScript code.
