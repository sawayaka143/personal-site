---
status: accepted
---

# Use shared semantic HTML with client-side JSON locales

The site must support English, Russian, and Kazakh on every main page while keeping page structure, metadata, and validation messages synchronized without losing visitor place. We decided to use shared semantic HTML pages (with English default markup) paired with typed JSON locale dictionaries (`en`, `ru`, `kk`) synced to `?lang=` and `localStorage`, instead of generating separate `/en/`, `/ru/`, and `/kk/` HTML folder trees.

## Considered Options

- **Shared HTML + JSON dictionaries + `?lang=` / `localStorage` sync (chosen)**: Guarantees single-source layout parity across all three languages, switches languages instantaneously without losing scroll position, enables automated key-parity tests in Vitest, and avoids Apache `.htaccess` rewrite issues on InfinityFree.
- **Separate `/en/`, `/ru/`, `/kk/` HTML trees**: Improves pure-HTML static SEO per route, but triples HTML maintenance across 5+ pages and risks structural drift between translations.

## Consequences

- Every visible string, `<title>`, `<meta name="description">`, `aria-label`, and contact-form validation message must map to a typed locale key and be verified for 100% parity across `en`, `ru`, and `kk`.
- `<html lang="...">` updates dynamically when the visitor switches locale, and initial page markup remains valid English before client hydration.
