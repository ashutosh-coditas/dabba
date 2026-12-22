# Design tokens

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22
- Code: `packages/ui/src/tokens.ts` (TypeScript) and `packages/ui/src/theme.css` (Tailwind theme, generated from the tokens with `pnpm theme`)

Direction: warm, homely and trustworthy. Not a cold fintech look. The brand is ours to define (open question Q-041).

## Colours
| Token | Value | Use |
|---|---|---|
| `primary` | `#D97706` | Turmeric. Fills, highlights, large decorative areas. Always paired with dark text (`on-primary`). |
| `primary-strong` | `#B45309` | Buttons with white text, links and small text on cream. |
| `on-primary` | `#2B2118` | Text and icons on `primary`. |
| `accent` | `#C8452B` | Terracotta. Attention, destructive actions, key moments. |
| `success` | `#2F7D4F` | Delivered, confirmed. Also the veg dot. |
| `info` | `#1F6F7A` | Information, links to help. |
| `background` | `#FFF8EE` | Page background (cream). |
| `surface` | `#FFFFFF` | Cards and sheets. |
| `text` | `#2B2118` | Body text (dark brown, softer than black). |
| `text-muted` | `#6B5D50` | Secondary text. |
| `primary-tint` | `#FDECCB` | Soft highlight background. |
| `accent-tint` | `#F8DDD6` | Warning and error background. |
| `success-tint` | `#DDF0E4` | Success background. |
| `info-tint` | `#D8ECEF` | Information background. |

**Reserved meanings.** Green and red carry status and the Indian veg and non-veg dot. Do not use them decoratively. Allergens and diet are always shown with an icon plus a label, never colour alone.

## Contrast (WCAG 2.x, computed)
Normal text needs 4.5:1 for AA; large text and UI shapes need 3:1.

| Foreground on background | Ratio | AA normal text |
|---|---|---|
| `text` on `background` | 14.93 | Pass |
| `text` on `surface` | 15.75 | Pass |
| `text-muted` on `background` | 6.02 | Pass |
| `text-muted` on `surface` | 6.35 | Pass |
| `on-primary` (`#2B2118`) on `primary` | 4.94 | Pass |
| white on `primary-strong` | 5.02 | Pass |
| `primary-strong` on `background` | 4.76 | Pass |
| white on `accent` | 4.84 | Pass |
| white on `success` | 5.04 | Pass |
| white on `info` | 5.81 | Pass |
| `accent` on `background` | 4.59 | Pass |
| `success` on `background` | 4.78 | Pass |
| `info` on `background` | 5.51 | Pass |
| `text` on each tint | 12.2 to 13.5 | Pass |
| white on `primary` | 3.19 | **Fail** (do not use for text) |
| `primary` on `background` | 3.02 | **Fail** for text (shapes and large icons only) |

## Typography
- Friendly sans-serif with Devanagari support so Hindi needs no redesign: **Noto Sans** (Latin and Devanagari).
- The shell uses the system font stack with Noto Sans first. Bundling Noto Sans locally (no network at demo time) is planned with the Hindi work.
- Base size 16 px. Cooks' and riders' apps use a larger base of 18 px.
- Line height 1.5 for body text. Avoid all caps for long text.

## Spacing, shape and touch
- Spacing scale: 4, 8, 12, 16, 24, 32, 48 px.
- Corners: 8 px for controls, 16 px for cards.
- Minimum tap target 44 px (48 px in the rider and cook apps).
- Elevation is subtle (one soft shadow); borders use `text` at low opacity.

## Variants by app
| App | Character |
|---|---|
| customer-web | Warm and friendly, food photography, rounded cards |
| cook-web | Same palette, fewer screens, larger controls and type, icons with labels |
| rider-web | High contrast, large targets, light and dark modes for outdoor use, always-visible sync status |
| ops-console | Calmer and denser, neutral surfaces, tables and filters, exceptions in `accent-tint` |

## Rules for code
- No hard-coded colours, sizes or fonts. Use tokens.
- Every colour pair used for text must be in the table above.
- Status is never colour alone (icon plus text).
