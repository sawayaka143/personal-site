# AGENTS.md: Working Instructions for `tsis/site`

Instructions for AI coding assistants and contributors working inside the standalone website repository (`tsis/site`).

## Scope & Domain Vocabulary

- **Domain terms:** Follow [GLOSSARY.md](./GLOSSARY.md) (`Chapter`, `Work Entry`, `Shelf Item`, `Locale`, `Public Boundary`, `Home Note`).
- **Architectural constraints:** Read [docs/adr/0001-vite-scss-static-build.md](./docs/adr/0001-vite-scss-static-build.md), [0002-client-side-json-i18n.md](./docs/adr/0002-client-side-json-i18n.md), [0003-lavender-pixel-cartridge-ui.md](./docs/adr/0003-lavender-pixel-cartridge-ui.md), and [0004-top-nav-monocraft-squircles-and-spa.md](./docs/adr/0004-top-nav-monocraft-squircles-and-spa.md) before changing build tooling, i18n, or UI tokens.
- **Git branches:** Keep `prototype/pixel-moodboard` untouched as the throwaway prototype archive. Land all production code, tests, and documentation on `main`.

## Commands

```bash
npm run typecheck
npm run build
npm run test
npm run test:e2e
```

## Coding & Visual Conventions

1. **No Tailwind CSS:** Use modular SCSS (`src/styles/`) compiled via pure Dart `sass` (`api: 'modern'`).
2. **Lavender Pixel UI:** Use the locked Lavender Meadow palette (`#D8D4EC`, `#E6E2F3`, `#F9F6EE`, `#C9D4D5`, `#CCBBE8`, `#F0D4DE`, `#2F273B`, `#524763`, plus stage grass/twilight, narrow purple scrollbar, and form-error shades) with the top navigation bar, fixed top-right single-button `EN / RU / ҚАЗ` dropdown switcher, and SVG `border-image` pixel squircles (`src/styles/_squircles.scss`). Never add offset neo-brutalist drop-shadow boxes.
3. **Typography:** Use self-hosted `Monocraft` (`src/assets/fonts/Monocraft.ttf`, SIL OFL 1.1) as the only web font; it covers Kazakh extended Cyrillic (`Ә Ғ Қ Ң Ө Ұ Ү Һ І`). Never load fonts or scripts from a CDN. Keep base body copy at `>= 16 px` and line-height `>= 1.4`.
4. **Separate Content from Presentation:** Store all UI copy, metadata, ARIA strings, and validation messages in `src/locales/en.json`, `ru.json`, and `kk.json`. Keep 100% recursive key parity across all three files.
5. **Security & Accessibility:**
   - Escape any dynamic or user-provided text with `escapeHtml` (`src/utils/html.ts`) before DOM insertion.
   - Use `rel="noopener noreferrer"` on all external `target="_blank"` links.
   - Mark decorative SVGs with `aria-hidden="true"`, keep semantic headings ordered (`h1` -> `h2` -> `h3`), and provide `:focus-visible` outlines.
   - Respect `@media (prefers-reduced-motion: reduce)`.
6. **Documentation Prose:** Never use em dashes or en dashes in Markdown prose.

## Public Boundary Checklist (Zero Leakage)

Before committing or deploying `dist/`, verify none of these appear in `src/` or `dist/`:
- Student ID number
- Home address, phone number, grades, or GPA
- Friends' or teammates' real names or photos
- Startup brand name or private links
- Third-party Pinterest images or URLs
- Any secret tokens, API keys, or hosting passwords

## Acceptance Verification (`AC-01` to `AC-14`)

Every change is verified against `npm run test:all`:
- `npm run typecheck` exits `0`
- `npm run build` produces all 6 static HTML entry points (`index.html`, `story.html`, `work.html`, `interests.html`, `contact.html`, `404.html`) in `dist/` with total gzipped assets under `250 KB`
- `npm run test` verifies 100% EN/RU/KK key parity, Kazakh Cyrillic glyph presence, 11 KBTU subjects, locale state helpers, contact validation/XSS escaping, and zero private-string leakage
- `npm run test:e2e` verifies multi-page navigation, in-place EN/RU/KK switching without scroll reset, `375 px` and `1280 px` zero horizontal overflow, reduced motion, custom `404.html`, and `axe-core` WCAG 2.1 AA compliance
