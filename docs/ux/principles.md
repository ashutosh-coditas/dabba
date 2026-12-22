# UX principles

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

## Principles
1. **Today first.** Every role's home screen answers "what is happening today?"
2. **Trust through transparency.** Always show what was charged or credited and why. Never hide the cutoff.
3. **Forgiveness with visible limits.** Skipping and undoing are easy before the cutoff, and the cutoff is always visible.
4. **Built for low literacy and low-end phones.** Icons with labels, short sentences, large targets, light pages.
5. **Offline-aware.** Every state says whether it is saved on the phone or confirmed by the server.
6. **Safety is loud.** Allergens and diet show in colour and icon on every meal card and on the cook's prep list.
7. **Status, not noise.** Use timelines (cooking, picked up, on the way, delivered) instead of many notifications.
8. **One main action per screen.** Secondary actions are quiet.
9. **Plain words.** One term per concept: "skip", "pause", "credit", "wallet", "cutoff". No jargon.
10. **Accessible by default.** WCAG AA contrast, visible focus, labels on inputs, screen-reader names, no colour-only meaning.

## Screen states (every screen)
Loading, empty, error, and (rider app) offline and syncing. Each has copy in the i18n files.

## Content and language
- All text comes from i18n keys (`@dabba/i18n`). English now, Hindi next.
- Keys are `area.screen.element` (for example `customer.home.skipButton`).
- No text in images. Numbers and dates use Indian formats (₹ and DD MMM YYYY).
- Money is shown from integer paise in rupees with two decimals.

## Patterns
- **Cutoff countdown:** "Skip until 12:00 am tonight" with a live remaining time. After the cutoff, a clear "locked" state and what is still possible.
- **Wallet:** a running list of credits and debits with a reason line for each.
- **Meal card:** dish name, photo, diet icon, allergen chips, cook name.
- **Rider list:** next stop first, large "Picked up" and "Delivered" buttons, a sync badge.
- **Ops board:** columns by risk, filters by area and cook, one-click actions with a required reason.
- **Confirmations:** destructive or money-moving actions use a sheet that states the effect in one sentence.

## Testing the UX
- Click-through prototype reviewed by the client before heavy build.
- Quick sessions with two or three real cooks and riders (the least predictable users).
- Accessibility checks in Playwright (axe) for the main journey of each app.
