# Yeskenov Aldiyar Personal Website

Trilingual (`Kazakh`, `Russian`, `English`), static multi-page personal website built for the KBTU Software Engineering TSIS #01 deliverable.

- **Author:** Yeskenov Aldiyar (Uralsk / Almaty, KBTU Information Systems, 3rd Year)
- **Visual Direction:** Lavender Meadow UI (top navigation bar, top-right `EN / RU / ҚАЗ` switcher, original pixel-art meadow backdrop, SVG pixel squircles, self-hosted `Monocraft` pixel font; see `ADR-0004`)
- **Live Site:** `https://sawayaka.infinityfree.io`
- **Public Contact:** `eskenoval14@gmail.com` and `https://github.com/sawayaka143`

## Sitemap & Architecture

```text
index.html      -> Home (introduction, quotes, quick stats, route highlights)
story.html      -> Story (6 chronological Chapters: Uralsk to Future Plans)
work.html       -> Work (Guitar Tuner, bounded startup app, video editing, 11 KBTU subjects)
interests.html  -> Interests (Off-Screen Shelf: guitar, sketchbook, manga, sports, games)
contact.html    -> Contact (public channels, validated mailto/copy form, Public Boundary)
404.html        -> Graceful trilingual pixel-art 404 screen returning to index.html
```

All HTML entry points load modular TypeScript (`src/main.ts`) and pure Dart Sass styles (`src/styles/main.scss`). Visible copy, document titles, `<meta name="description">`, ARIA labels, and form validation errors live in typed JSON Locale dictionaries (`src/locales/en.json`, `ru.json`, `kk.json`) synchronized with `?lang=en|ru|kk` and `localStorage`.

See also:
- [GLOSSARY.md](./GLOSSARY.md) for canonical project terminology
- [docs/adr/](./docs/adr/) for Architecture Decision Records (`0001` to `0004`)
- [docs/diagrams/](./docs/diagrams/) for editable PlantUML sources
- [LICENSES.md](./LICENSES.md) for dependency, font, and original SVG licensing

## Commands

Run from `tsis/site/`:

```bash
npm install
npm run dev         # Start local Vite dev server
npm run typecheck   # Run strict TypeScript check (tsc --noEmit)
npm run build       # Compile static production bundle into dist/
npm run preview     # Preview compiled dist/ locally
npm run test        # Run Vitest unit & privacy/build verification tests
npm run test:e2e    # Run Playwright + axe-core WCAG 2.1 AA browser tests
npm run test:all    # Run typecheck, build, unit tests, and E2E tests
```

## Static Deployment (InfinityFree HTTPS)

1. Run `npm run build` (`vite.config.ts` sets `base: './'` so all CSS/JS/HTML references are relative and portable).
2. Open InfinityFree Hosting Accounts -> Manage -> File Manager (`htdocs/`).
3. Upload the entire contents of `dist/` (`index.html`, `story.html`, `work.html`, `interests.html`, `contact.html`, `404.html`, and `assets/`) directly into `htdocs/`.
4. Open the HTTPS URL of your free subdomain and verify `EN`, `RU`, `ҚАЗ`, mobile (`375 px`), desktop (`1280 px`), contact form validation, and `404.html`.

## Public Boundary

Per the project's privacy and ethical rules, the following details must never appear in `src/` or `dist/`:
- Student ID number, grades, GPA, transcripts, phone number, home address, or personal ID documents
- Friends' or teammates' real names, social handles, or photographs
- Startup brand name, internal links, or unreleased product details
- Downloaded third-party Pinterest moodboard images (all visual assets in `dist/` are 100% original inline SVGs and SIL OFL 1.1 fonts)
