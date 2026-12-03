---
status: superseded by ADR-0004
---

# Adopt sticky cartridge-spine layout with Lavender Meadow palette, flat pixel borders, and Tiny5 typography

After reviewing the four-variant UI prototype (`A`, `B`, `C`, `D`), we chose Prototype C's sticky left cartridge-spine layout combined with Prototype A's Lavender Meadow color palette (`download.jpg`), a full-bleed original pixel-art meadow backdrop (replacing plain flat page backgrounds, `d379596` on `prototype/pixel-moodboard`), flat crisp 2 px borders with subtle top bevels (removing all offset neo-brutalist drop shadows), and `Tiny5` (SIL OFL 1.1) across the entire interface, instead of keeping offset drop shadows, green-first defaults, or Latin-only pixel fonts (`Pixelify Sans`, `Press Start 2P`).

## Considered Options

- **Cartridge Spine + Lavender Meadow + Pixel Backdrop + Flat Borders + Tiny5 (chosen)**: Preserves clear left navigation, persistent EN/RU/KK switcher, and optional biome toggle while framing content over an original pixel-art meadow and resting-cat SVG scene (`download.jpg` / `download (1).jpg` palettes) with verified Kazakh Cyrillic glyphs (`Ә Ғ Қ Ң Ө Ұ Ү Һ І`).
- **Plain Solid Page Background**: Rejected after prototype inspection because solid white or flat un-illustrated backgrounds felt empty compared to the moodboard meadow atmosphere.
- **Offset Drop-Shadow Pixel Cards**: Rejected during visual review because hard offset rectangular shadows looked visually cheap and noisy.
- **Pixelify Sans / Press Start 2P**: Rejected because Kazakh extended Cyrillic characters fall back to mismatched system fonts or render as missing glyph boxes.

## Consequences

- `Tiny5` (`JetBrains Mono` fallback) governs headings, navigation, body text, and form controls, requiring generous line height (`1.6`) and clear font sizing (`16 px` body minimum) to preserve readability across Kazakh, Russian, and English.
- All shipped backdrop artwork is 100% original inline SVG (`pixelSprites.ts`) rather than copyrighted moodboard raster files, with translucent high-contrast cream/lavender surfaces (`rgba(..., 0.94)`) preserving WCAG 2.1 AA text readability.
- Production pages (`Home`, `Story`, `Work`, `Interests`, `Contact`, `404`) share one persistent cartridge spine shell across all routes.
