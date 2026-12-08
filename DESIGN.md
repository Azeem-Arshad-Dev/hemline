# Hemline design system

Direction: an editorial fashion lookbook. The photos carry the colour, so the interface stays quiet: warm paper neutrals, one deep green for actions, a grotesque display face over a readable serif. Not based on UXKIN references (not connected); based on the existing site and common lookbook patterns.

## Color (CSS variables in `site/css/style.css`)

| Token | Light | Dark | Role |
|---|---|---|---|
| `--paper` | #F3F0EA | #16191E | Page background |
| `--panel` | #FBFAF7 | #1D2128 | Cards, inputs, info panels |
| `--ink` | #1F2430 | #EAE7E1 | Headings and body text (contrast > 12:1) |
| `--muted` | #5A5F68 | #A3A7AE | Secondary text, captions (contrast > 5:1) |
| `--rule` | #D9D4CA | #2E333B | Borders, dividers, photo placeholder |
| `--accent` | #2F5D50 | #8CC7B3 | Primary buttons, links, focus ring, formality dots |
| `--on-accent` | #FFFFFF | #16191E | Text on the primary button |

No gradients. Overlays on photos use a dark translucent panel (rgba 20,22,27,.62) with white text.

## Typography

- Display / UI: Bricolage Grotesque (self-hosted, 600–700 for headings, 500–600 for UI).
- Body: Source Serif 4, 17px, line height 1.6, measure up to 70ch.
- Scale: 12 (badges) · 14 (meta) · 15 (captions) · 17 (body) · 19–20 (lede) · 24 (h2) · 32 (section titles) · clamp(35–58) (h1).

## Spacing and layout

- 4-based scale: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 88.
- Content width 1200px with 20px side gutters; sections 48–88px apart.
- Photos are always 4:5 portrait, `object-fit: cover`, focused on the upper body.

## Shape and depth

- Radius: 18px (photos, cards, panels), 14px (overlay bar), 999px (buttons, chips, badges).
- One shadow: the showroom photo (0 24px 48px -24px rgba(0,0,0,.45)). Everything else is flat with 1px borders.

## Components

- Buttons: primary (accent fill), secondary (outline). Hover brightens or darkens the border; focus shows a 3px accent outline.
- Chips: outline; selected = ink fill. Search: pill input with an icon.
- Outfit card: photo with a category badge, title, one-line tagline; photo zooms 4% on hover.
- Outfit page: sticky photo left, text right; pieces as tags; three info panels; previous/next pager.

## Imagery

Real outfit photos from Unsplash (Unsplash License), one per outfit, stored as WebP in `site/images/`. Icons are simple 1.8px line icons drawn inline (hanger, arrows, search, sun, moon). No illustrations, no emoji.
