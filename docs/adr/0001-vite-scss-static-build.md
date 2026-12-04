---
status: accepted
---

# Use Vite, SCSS, and TypeScript for a static build

We need full visual freedom for a custom pixel-art aesthetic derived from our moodboard while shipping plain static assets that run identically on InfinityFree (`htdocs/`) and Vercel. We decided to use Vite, pure Dart `sass` (SCSS), and TypeScript compiling to `dist/`, rather than Tailwind CSS, a heavy SPA framework, or hand-managed unbundled static files.

## Considered Options

- **Vite + SCSS + TypeScript (chosen)**: Fast local dev server with HMR, full control over custom pixel borders, dither patterns, and dual-biome CSS tokens in SCSS, zero runtime framework bloat, and clean `dist/` static output.
- **Tailwind CSS + React**: Utility classes conflict with bespoke pixel-art borders and shadows, and React adds unnecessary runtime weight for a content-focused personal site.
- **Unbundled plain HTML/CSS/JS**: Avoids a build step, but loses SCSS variables/mixins, TypeScript safety across trilingual dictionaries, and fast modular prototyping.

## Consequences

- Requires Node.js and `npm run build` before uploading `dist/` to InfinityFree `htdocs/`.
- Keeps `base: './'` in `vite.config.ts` so the five main pages resolve their assets under a root domain or a subpath. `404.html` sets `<base href="/">` because Apache serves it at any missing address, so the deployed site must sit at the domain root (InfinityFree `htdocs/`).
