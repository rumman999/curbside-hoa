# Curbside design system

Concept: **house-number plaques and door-hanger notices.** The thing an inspector actually sees on the street is the number on the house; the thing a resident actually receives is a printed hanger on the door. The UI is built from those two objects.

## Tokens
| Token | Value | Use |
|---|---|---|
| Ink | `#17231D` | All text, plaque borders, hanger outlines |
| Paper | `#FFFFFF` | Page background (no cream, no tint) |
| Primary | `#1F5C3F` | Main buttons, links, active nav |
| Panel | `#E9EFE7` | Secondary panels, evidence, fines |
| Due soon | `#F2B705` | Cure date within 5 days (ink text on it) |
| Overdue | `#B3261E` | Past cure date, destructive actions (white text on it) |
| Muted text | `#45554B` | Secondary text (AA on white and on panel) |
| Rule lines | `#C9D3C6` | Dividers |

Type: **Barlow Condensed** (600–700, uppercase for headings) for headings and every number; **Barlow** for body. Numbers use tabular figures.
Shape: 4px corners everywhere. Spacing on an 8px grid (Tailwind 2/4/6/8 steps).

## Signature elements
- **Plaque**: house number in Barlow Condensed bold inside a 2px ink border. `xl` size (8–9rem) on case pages and inspection; `sm` in lists. A case is identified by its number first, rule second.
- **Door hanger**: notices render as a white card with a 2px ink outline, a punched hole and slit at the top, double rules around "Notice of violation", the house number and red "Correct by" date, and a dashed tear line with the fine schedule.

## Rules
- One focal point per screen: dashboard = giant red overdue count; inspection = plaque; case = plaque + hanger.
- Lists are rows with plaques, not grids of identical cards.
- No gradients, glass, glows, shadows-as-decoration, emoji icons or slogans. No Inter.
- Color is never the only signal: overdue/due tags also carry text.
- Contrast: ink on white 15.6:1, white on primary 7.6:1, white on overdue 6.5:1, ink on due-yellow 9.6:1, muted on panel 6.4:1.
