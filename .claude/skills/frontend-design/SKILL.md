---
name: frontend-design
description: Use when building or restyling UI (screens, components, CSS). Produces distinctive, intentional, mobile-first interfaces instead of generic AI-looking defaults. Invoke with /frontend-design before UI work.
---

# Frontend design

Act as the design lead who has to give this product its own visual identity. The client has already rejected anything that looks templated. Make deliberate choices specific to the subject; do not fall back on defaults.

## Before writing code

1. Read the existing CSS and components first. Match and refine the established system (tokens, spacing, naming) instead of introducing a parallel one.
2. State in 3-4 lines the product's subject, who uses it, and its main job. If unclear, ask once.
3. Write a compact plan:
   - Color: 4-6 named hex values, with light and dark variants.
   - Type: one or two families with clear roles, a defined size scale.
   - Layout: one sentence per screen, plus alignment rules.
   - The one memorable element (spend boldness in a single place, keep the rest quiet).
4. Check the plan: if any choice is what you would produce for any similar app, change it and say why.

## Avoid these AI tells

- Purple/blue neon accents and decorative gradients.
- Identical rounded cards with the same soft shadow on everything.
- One border-radius everywhere, regardless of hierarchy.
- Cream background + serif + terracotta accent as an automatic "tasteful" look.
- Near-black background with a single acid-green accent.
- ALL-CAPS tracked eyebrow labels above every heading.
- Emoji as icons, "→" on every button, one word of a headline in a different color.
- Fade-and-slide-up on every section, hover effects on every card.
- Generic fonts picked by reflex (Inter, Roboto, Arial, system-ui as the "design").

## Principles

- Typography carries personality: pick typefaces deliberately, keep line length under ~70 characters, give body text comfortable line-height.
- Structure is information: borders, dividers and labels must encode something real, not decorate.
- Motion only when it answers a user action (open, expand, confirm). Respect `prefers-reduced-motion`.
- Color: harmonious palette, sufficient contrast (WCAG AA), real dark theme (not just inverted).

## Quality floor (always)

- Mobile-first. Touch targets at least 44x44px. No horizontal scroll at 360px width.
- Visible keyboard focus on every interactive element.
- Support `prefers-color-scheme` light and dark.
- Safe-area insets on installed PWAs (`env(safe-area-inset-*)`).
- Use CSS custom properties for all colors, spacing and radii; no magic numbers scattered in components.
- Watch CSS specificity: avoid selectors that cancel each other (e.g. `.section` vs element selectors for padding/margin).

## Copy in the interface

- Write in the user's language (Italian here), sentence case, plain verbs.
- Buttons say what happens: "Salva turno", not "Invia". Keep the same name for an action across the whole flow.
- Errors say what went wrong and how to fix it. Empty states invite the next action.

## Stack constraints

- Keep the current stack. If the project uses plain JS and CSS, do not add frameworks, build steps, or UI libraries to achieve a look.
- Prefer small, local changes to CSS tokens over rewriting components.

## Self-critique

After building, review the result at 360px width in light and dark. Remove one decorative element before finishing. List in two lines what you chose and why.
