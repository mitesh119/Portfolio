# Miteshkumar Moirangthem, portfolio

An [Astro](https://astro.build) site with one page and no server. Needs Node 22.23.4 or later.

    npm install
    npm run dev       # local preview
    npm run build     # static files in dist/, ready for Vercel, Netlify or any host

On Vercel the site picks up its own address. Elsewhere, or with a custom domain, set `SITE_URL` (for example `https://your-domain.com`) when building, so link previews work.

## Where things are

- `src/data/content.js`: all text except publications (research areas, projects, path, NimbusMD, contact).
- `src/data/research.json`: publications, citations and institutions. Same format as the previous site.
- `scripts/sync-research.mjs` and `.github/workflows/sync-research.yml`: the weekly Google Scholar sync, carried over unchanged. It needs the `SERPAPI_KEY` secret (and optionally `OPENALEX_API_KEY`).
- `src/scene/`: the 3D atoms. `systems.js` builds each model, `renderer.js` draws and inks them, `index.js` ties them to scrolling.
- `src/scripts/loader.js`: the loading screen. It shows once per tab, follows real loading progress, and any click or key skips it.
- `src/scripts/network.js`: the co-author molecule. Its topics are the `topics` list in `content.js`; a new paper that matches none gets its own group until you add it.
- `scripts/make-land.mjs` (`npm run land`): the land on the globe. Run it when an institution in a new country is added. The regions the globe visits are the `regions` list in `content.js`.
- `public/img/`: photos, paper graphics, logos.

A new paper graphic goes in `public/img/` as `.webp`, and its `toc` field in `research.json` should read `/images/toc/<name>.webp`.

Built with three.js, GSAP (ScrollTrigger, SplitText) and Lenis. The drawing style follows David Goodsell's molecular illustrations.
