# Foldline

Concept website for a corrugated carton factory, designed by Azentra. Foldline is not a real company, and its factory figures are sample data.

**Built with** Astro (makes plain HTML pages), three.js (the 3D carton story on the home page) and Supabase (stores quote requests).

| Job | Command |
| :--- | :--- |
| Work on it locally | `npm install`, then `npm run dev -- --port 4330` |
| Make the finished site | `npm run build`, output goes to `dist/` |
| Redraw the product pictures | `node scripts/render-stills.mjs` while the local site is running on port 4330 |

## Where things are

- Words and product details: `src/lib/data.ts`. WhatsApp number and links: `src/lib/site.ts`.
- 3D story: `src/scene/line.js` (movement), `src/scene/kit.js` (materials and parts), `src/scene/mount.js` (scroll and labels).
- Database rules: `supabase/001_foldline_enquiries.sql`. Visitors can add a request and nothing else.
- `/admin/` shows real requests after sign-in. `/admin/sample/` is public and uses made-up ones.

## Hosting

- **Vercel**: pushing a branch makes a preview, pushing `main` updates the live site. `api/keep-awake.js` runs once a day so the free database does not go to sleep.
- **Hostinger**: upload everything inside `dist/`. `.htaccess` is already in there. The daily job does not run there, so set up a cron job that calls the `foldline_ping` function.

## Before using this for a real client

Remove the `noindex` line in `src/layouts/Base.astro`, the "not a real company" lines in the footer, quote page and `public/llms.txt`, and replace the sample figures, stock photos and the site address in `astro.config.mjs` and `public/robots.txt`.

Photos are from Unsplash, used under the Unsplash License: Bing Zhang, Lucy Francesca Yanamango Veliz, Kat von Wood, Lalit Kumar and Kenshi Kingami.
