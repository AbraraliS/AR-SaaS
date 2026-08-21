# Design.md — Visual System

Two distinct visual contexts exist in this product and should feel different on purpose:

1. **Platform UI** (client dashboard + admin) — utilitarian, efficient, built for repeated daily use.
2. **Public diner menu** — per-restaurant branded (uses `theme_color`), warm, appetite-appealing, mobile-first.

## 1. Platform UI (Dashboard & Admin)

### Color Palette
- **Base**: neutral, near-black text on off-white background — not pure black/white (too harsh for long sessions).
  - Background: `#FAFAF9` (warm off-white)
  - Surface/cards: `#FFFFFF`
  - Border: `#E7E5E4`
  - Text primary: `#1C1917`
  - Text secondary: `#78716C`
- **Accent (primary action)**: `#2563EB` (blue-600) — links, primary buttons, active nav.
- **Status colors** (used in Kanban + status badges):
  - Draft: `#78716C` (neutral gray)
  - Pending 3D: `#D97706` (amber-600)
  - Live: `#16A34A` (green-600)
  - Hidden/Sold Out: `#DC2626` (red-600)
- **Dark mode**: optional for MVP, not required — skip unless requested.

### Typography
- Font: **Inter** (variable font, free, excellent at small sizes for dense dashboard UI). Load via `next/font`.
- Scale:
  - Page title: 24px / semibold
  - Section header: 18px / semibold
  - Body: 14px / regular
  - Label/caption: 12px / medium, uppercase tracking for status badges
- Line height: 1.5 for body text, 1.2 for headings.

### Components
- Buttons: solid accent for primary action, outline/ghost for secondary. 8px border radius — consistent, not overly rounded (this is a work tool).
- Cards: 1px border + subtle shadow (`0 1px 2px rgba(0,0,0,0.04)`), 12px border radius.
- Kanban columns: fixed-width, light gray background (`#F5F5F4`), cards inside are white.
- Forms: label above input, 6px radius inputs, focus ring in accent color.
- Tables (client list, item list): zebra-free, border-bottom row separators only, hover highlight `#F5F5F4`.

## 2. Public Diner Menu

This page must adapt to each restaurant's `theme_color` while staying legible and appetizing. Treat `theme_color` as an **accent**, not a background flood.

### Layout Principles
- Mobile-first, single column on phones, 2-3 column grid on tablet/desktop.
- Large, high-quality photo per item (this is a food menu — imagery leads).
- Price right-aligned or clearly separated from description, never crowding the dish name.
- "View in AR" button: uses `theme_color` as background, always paired with an AR/cube icon so its purpose is instantly clear before the label is even read.

### Color Handling
- `theme_color` drives: AR button, category tab underline/active state, small accents (price tag, "Sold Out" ribbon uses a fixed red regardless of theme for universal recognition).
- Background stays neutral (white or very light gray) regardless of theme color — never theme the whole page background, since arbitrary restaurant colors could hurt legibility or clash with food photography.
- Auto-generate a readable text color (black/white) against `theme_color` for the AR button label (simple luminance check).

### Typography (public menu)
- Font: **Inter** for UI chrome (prices, buttons, labels) to stay consistent with the platform, but allow an optional **display font for restaurant name/header** (e.g., a serif like "Fraunces" or "Playfair Display") to give each restaurant a touch of identity without a full custom-theming system in MVP.
- Item name: 16-18px / semibold
- Description: 14px / regular, secondary text color, max 2-3 lines with ellipsis
- Price: 14-16px / semibold, tabular figures

### AR Interaction States
- Default: "View in AR" button with cube icon.
- Loading `.glb`: subtle skeleton/spinner inside the button, not a full-page blocker.
- No model yet (`pending_3d`): show the 2D photo with a small "3D preview coming soon" badge instead of an AR button — sets expectations, doesn't look broken.
- Sold out: photo desaturated slightly, "Sold Out" ribbon overlay, AR button disabled/hidden.

### Iconography
- Use a single consistent icon set (e.g., Lucide, free & tree-shakeable, already common in Next.js/Tailwind projects) across both platform UI and public menu — no mixing icon styles.

### Motion
- Keep animations minimal and fast (150-200ms ease-out) — status changes, hover states, Kanban drag. No decorative animation on the public menu that could delay perceived load time.
