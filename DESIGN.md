# Fedra — design record

Static marketing site: `index.html`, `styles.css`, `main.js`, `assets/`. No build step. Fonts are self-hosted in `assets/fonts/`.

## Direction
The picture is a paper **nota**, the receipt form every Indonesian shop knows. In the hero it is filled in by hand, with a wrong total crossed out. Further down, the same form is filled from a chat.

- Rejected by Kai, do not bring back: the tile board, overlapping hero cards, the dark SaaS look (near-black, glow, fake dashboards), and the "kesepakatan kerja" sheet with a native dropdown.
- Every fragment is an example made by Fedra and labelled as one. No client logos, testimonials or stats.
- Copy is plain Indonesian for owners without an IT team. No SOW, UAT, discovery or deliverable.
- The AI answer stays prominent and keeps three points: AI is a tool, the design follows what the client approved without a long process, revisions are open short of replacing the whole agreed design.

## Type
- Archivo for everything, using its width axis: 116% for headlines (it follows the wide wordmark), 100% for text, 85% for the printed labels on the nota. Weights 400 and 600.
- "Bolpoin" (Nothing You Could Do) only for handwriting on the hero nota.

## Colour
- Blue #005bff, navy #0b1d57, ink #04060c, white, pale #eaf0fd, mark #bcd2ff, nota lines #7f9fe6. Flat fields only: no gradients, glows or shadows.

## Layout
- 1240px container, equal margins, square corners; only buttons and chat bubbles are round.
- The three payment blocks are 40/30/30 wide because that is what they mean.

## Motion
- Hero: the nota is written once in order (about 3.6s), including the crossed-out total. No loops.
- Demo: phrases are marked in the chat, then land in the nota. It plays once and has a replay button.
- `prefers-reduced-motion` shows the finished state.

## Later (Kai's call)
- **Photos:** team photos, a photo of the work process, and one or two real projects. Best places: a team block before the FAQ, and a project block after `#contoh`. A real photographed nota could replace the drawn one in the hero.
- **Contact:** WhatsApp number and a working `halo@fedra.id`. Every contact button leads to that address.
- Prices are indicative (from the business plan) and need confirming before launch.
