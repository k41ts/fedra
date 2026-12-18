# Fedra — design record

Static marketing site: `index.html`, `styles.css`, `main.js`, `assets/`. No build step.

## Direction
Contained SaaS layout. It has a 1200px container with equal margins, a fixed nav that turns solid once you scroll, and a two-column hero with live product UI. Each section follows the same pattern: a heading and lead on the left and right, with content below them.

- The first build used a tile board from design-taste-frontend (seed 23790538). Kai rejected it as "aneh, tidak profesional", so it was dropped. Kai's instruction outranks the lead skill.
- The proof is the interface itself. Every fragment (`data-ui`) is a working example built by Fedra and labelled as one. The site uses no client logos, testimonials or stats.

## Type
- General Sans (Fontshare), weights 400, 500 and 600, in one family.
- Steps: small 0.875rem · body 1–1.0625rem · lead 1.125–1.3125rem · head 2–3.25rem · hero 2–4rem.
- Display text uses tracking from -0.03 to -0.035em and leading from 1.02 to 1.05. Each hero line is set `nowrap`, so it is always exactly 2 lines.

## Colour
- Ground #04060c. Surfaces #0a0f1d / #0f1628 / #151e36. Ink #f3f5fa, with #a3acc2 for secondary text.
- Accent #005bff, sampled from the logo sparkle; hover state #2a75ff. Sky #9dbaff for small labels. Navy-2 #0f2a7a for chart bars and the UAT stage.
- Allowed brand exceptions: the hero has a soft navy radial glow (the brand itself uses a navy-to-black gradient), the floating UI cards cast shadows, and surfaces have 1px outlines at 9–16% alpha.

## Space
- `--pad` clamp(20px, 4vw, 40px). Sections are spaced by `--sec` clamp(96px, 11vw, 152px).
- Radii: 14px for cards, 8px for inner rows, 20–24px for the planner, price list and CTA. Buttons are fully round (pill).

## Motion
- Easing: `--ease-out` cubic-bezier(.22,1,.36,1), `--ease-io` cubic-bezier(.65,0,.35,1).
- Hero entrance: the headline lines rise in 1100ms with a 90ms offset, the sub, actions and facts follow at 300, 400 and 500ms, the cards slide in at 250 and 450ms, and the sparkle spins in at 700ms.
- Live loops: the tracker cycles every 1.5s, the log adds a line every 2.6s, the sync status flips, the chat and email type themselves, counters count up, and the bars grow.
- Stagebar: segment widths animate to match the planned weeks, and the termin amounts tween over 450ms.
- Section entrances rise 20px over 800ms, staggered 70ms per sibling. On phones (≤640px) they are skipped and content shows at once.
- The hero visual tilts toward the pointer on fine-pointer devices.
- `prefers-reduced-motion` turns off travel and loops; all content stays visible.

## Open items
- `halo@fedra.id` is a placeholder until the real address exists.
- All prices are indicative (from the business plan) and need confirming before launch.
- The site has no video or photography. The UI fragments stand in for imagery.
