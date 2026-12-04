---
status: accepted
---

# Adopt top navigation bar, locked Lavender Meadow palette, Monocraft typography, SVG pixel squircles, and SPA routing

After post-T6 visual and interactive iteration, we superseded `ADR-0003`'s sticky left cartridge spine, Sunlit Meadow biome toggle, flat rectangular `2 px` borders, and `Tiny5`/`JetBrains Mono` stack with a 5-column top navigation bar, a fixed top-right single-button `EN / RU / ҚАЗ` dropdown switcher, a locked Lavender Meadow palette, self-hosted `Monocraft` (`Tiny5` fallback), SVG `border-image` pixel squircles, client-side SPA routing, and an interactive Home companion/note stage. Removing the permanent left column lets the full-bleed pixel meadow backdrop and hero cat/guitar scene breathe on desktop while keeping navigation compact, and collapsing the 3 locale pills into a single dropdown button saves horizontal header space across desktop and mobile.

## Considered Options

- **Top Nav Bar + Fixed Switcher + Lavender-Only + Monocraft + Squircles + SPA (chosen)**: Maximizes viewport width for the Lavender Meadow scene and handbook cards, avoids font-mismatch flash via self-hosted `Monocraft.ttf` with `Tiny5` fallback, adds tactile pixel-stepped squircle corners, and enables smooth in-app transitions (`pushState`/`popstate`) plus interactive Home companion notes without breaking direct entry to the 6 static HTML files.
- **Sticky Left Cartridge Spine + Biome Toggle (`ADR-0003`)**: Rejected during UI/UX polish because the permanent `268 px` left column cramped the hero stage and the secondary Sunlit Meadow theme diluted the unified Lavender Meadow identity.
- **Flat `2 px` Rectangular Borders + `Tiny5` / `JetBrains Mono`**: Replaced because stepped SVG squircles (`_squircles.scss`) and `Monocraft` gave sharper pixel-craft proportions; `line-height: 1.4` keeps compact card density.

## Consequences

- `Monocraft` (self-hosted `src/assets/fonts/Monocraft.ttf`, SIL OFL 1.1) governs the UI (the `Tiny5` CDN fallback was removed after review finding `R-04`) at `16 px` base size and `1.4` body/lead line-height.
- `Lavender Meadow` is the sole palette (`BiomeMode` and `aldiyar_biome` storage removed).
- Public Boundary disclosure lives on the `Contact` page and metadata rather than a persistent site-wide footer.
- All 6 Vite HTML entry points remain in `dist/` for direct deep-linking and static hosting, while internal navigation intercepts links via `src/router.ts`.
