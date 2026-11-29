# Crowngate

The website for Crowngate, served at [crowngate.io](https://crowngate.io).

It is plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser to see it. Push to `main` and GitHub Pages puts the new version live in about a minute.

## Files

- `index.html` is the home page; each other `.html` file is one page (AI services, creators, strait.wavs, LEDGE, Real Players, Nourish Net, about, contact, 404).
- `assets/site.css` and `assets/site.js` are shared by every page; `assets/img` and `assets/gate` hold the pictures and the gate frames.
- `tools/build-pages.cjs` writes every page, so the shared header, footer and copy stay in step.
  To change a page, edit that file and run `node tools/build-pages.cjs` (Node 16 or newer, nothing to install), then commit the regenerated `.html` files.
- `CNAME` tells GitHub Pages the site lives at crowngate.io.
- `.nojekyll` tells GitHub Pages to serve the files as they are.

## Still a preview

These parts are placeholders and need real links before the site is shared widely:

- The contact form shows a thank-you note but sends nothing.
- "Members: sign in with Discord" and "Join the Real Players Discord" go nowhere.
- The LEDGE screen shows sample numbers.
