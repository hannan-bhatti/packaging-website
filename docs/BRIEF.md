# Foldline: what this site is

Concept site for a made-up Pakistani corrugated carton factory, designed by Azentra. Agreed 2026-12-24.

- **Look**: cool grey product studio, one giant 3D carton, cutting-plan lines. Solid line = cut, dashed line = fold, everywhere on the site. Deep green is the only accent.
- **References**: Yucca Packaging (product as hero, links by industry), Loopsii (visible grid, small labels).
- **Big moment**: scrolling takes one sheet from paper roll to board, print, cut, fold and pallet (`src/scene/line.js`).
- **Pages**: Home, Products, Factory, Industries, Quote. Admin at `/admin`, public sample at `/admin/sample`.
- **Quote form**: saves to Supabase, then opens WhatsApp with the details filled in.
- **Honesty**: footer says it is a concept site. No invented reviews, clients or certificates. Factory figures are marked as sample data. The site tells Google not to list it.
- **Type and colour**: Host Grotesk only. Grey `#e3e6e5`, ink `#17201d`, green `#1c5a43`, kraft only on real board.
- **Hosting**: static files, so it runs on Vercel or Hostinger. The daily database wake-up (`api/keep-awake.js`) runs on Vercel only.

The version before this redesign is commit `c99912b`.
