# Dativerse

Personal site for Dat, a fullstack software engineer: "I get paid by saving you money."
Built with Next.js (App Router) and Tailwind CSS v4 and exported as a fully static site (SSG).

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build

```bash
npm run build      # static output in ./out
npm start          # preview ./out locally
```

Deploy `out/` to any static host (GitHub Pages, Cloudflare Pages, Netlify, S3, Nginx, ...).

### Domain & SEO

The canonical domain (`https://dativerse.com`) is used for the canonical URL, sitemap,
robots.txt, structured data and share previews. To build for another domain:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build
```

Generated at build time (all static files in `out/`):

| File                    | Source                               | Purpose                                   |
| ----------------------- | ------------------------------------ | ----------------------------------------- |
| `og-image.png`          | `app/og-image.png/route.jsx`         | Link preview image (LinkedIn, X, Slack…)  |
| `apple-touch-icon.png`  | `app/apple-touch-icon.png/route.jsx` | iOS home-screen icon                      |
| `manifest.webmanifest`  | `app/manifest.js`                    | Install name, colours, icons              |
| `robots.txt`            | `app/robots.js`                      | Crawl rules + sitemap location            |
| `sitemap.xml`           | `app/sitemap.js`                     | Page list for search engines              |

Titles, description and share-image text live in `seo` / `ogImage` in `data/site.js`;
schema.org JSON-LD (WebSite, Person, Organization) is in `components/StructuredData.jsx`.

## Editing content

All copy, links (email, LinkedIn) and section data, including the animated short's scenes, live in [`data/site.js`](data/site.js).
Components under `components/sections` only render that data.

| Path                         | Purpose                                     |
| ---------------------------- | ------------------------------------------- |
| `app/layout.jsx`             | Fonts (Space Grotesk, Inter, JetBrains Mono), SEO metadata |
| `app/globals.css`            | Design tokens (colors, fonts) via `@theme`   |
| `components/sections/*`      | One file per page section                    |
| `components/ui/*`            | Buttons, icons, section shell                |
| `components/short/*`         | Animated short rendered in the browser: player, scene visuals, and `audio.js` (soundtrack + sound effects synthesized with the Web Audio API — no audio files, nothing to license) |
