import { pixelLavenderBackdropSvg, pixelSunlitBackdropSvg } from '../art/pixelSprites';
import { buildLocalizedHref, SUPPORTED_LOCALES } from '../i18n/engine';
import type { BiomeMode, LocaleCode, LocaleDictionary, PageId } from '../types';
import { escapeHtml } from '../utils/html';

export interface ShellRenderOptions {
  dict: LocaleDictionary;
  pageId: PageId;
  biome: BiomeMode;
  pageContentHtml: string;
}

const NAV_ROUTES: readonly { page: Exclude<PageId, 'not-found'>; href: string }[] = [
  { page: 'home', href: './index.html' },
  { page: 'story', href: './story.html' },
  { page: 'work', href: './work.html' },
  { page: 'interests', href: './interests.html' },
  { page: 'contact', href: './contact.html' }
];

const LANG_LABELS: Record<LocaleCode, string> = {
  en: 'EN',
  ru: 'RU',
  kk: 'ҚАЗ'
};

export function renderPageShell({ dict, pageId, biome, pageContentHtml }: ShellRenderOptions): string {
  const biomeLabel = biome === 'lavender' ? dict.nav.biomeLavender : dict.nav.biomeMeadow;
  const backdropSvg = biome === 'lavender' ? pixelLavenderBackdropSvg() : pixelSunlitBackdropSvg();

  const langButtons = SUPPORTED_LOCALES.map((code) => {
    const isActive = dict.code === code;
    return `<button
      type="button"
      class="lang-btn ${isActive ? 'is-active' : ''}"
      data-lang="${code}"
      aria-pressed="${isActive}"
    >${LANG_LABELS[code]}</button>`;
  }).join('');

  const navLinks = NAV_ROUTES.map((route) => {
    const isCurrent = pageId === route.page;
    const label = dict.nav[route.page];
    const href = buildLocalizedHref(route.href, dict.code);
    return `<a
      href="${escapeHtml(href)}"
      class="spine-nav__link ${isCurrent ? 'is-current' : ''}"
      ${isCurrent ? 'aria-current="page"' : ''}
    >${escapeHtml(label)}</a>`;
  }).join('');

  return `
    <div class="site-shell ${biome === 'meadow' ? 'is-meadow' : ''}">
      <a class="skip-link" href="#main-content">${escapeHtml(dict.meta.skipToContent)}</a>

      <div class="site-backdrop" aria-hidden="true">
        ${backdropSvg}
      </div>

      <div class="site-layout">
        <aside class="cartridge-spine">
          <div class="cartridge-spine__header">
            <span class="cartridge-badge">${escapeHtml(dict.meta.cartridgeCode)}</span>
            <p class="spine-author">${escapeHtml(dict.meta.author)}</p>
            <p class="spine-role">${escapeHtml(dict.meta.role)}</p>
            <p class="spine-location">${escapeHtml(dict.meta.location)}</p>
          </div>

          <div class="lang-switcher" role="group" aria-label="${escapeHtml(dict.nav.langGroupLabel)}">
            ${langButtons}
          </div>

          <button
            type="button"
            class="biome-btn"
            data-biome-toggle
            aria-pressed="${biome === 'meadow'}"
          >${escapeHtml(biomeLabel)}</button>

          <nav class="spine-nav" aria-label="${escapeHtml(dict.nav.ariaLabel)}">
            ${navLinks}
          </nav>
        </aside>

        <div class="site-column">
          <main id="main-content" class="site-main" tabindex="-1">
            ${pageContentHtml}
          </main>

          <footer class="site-footer">
            <p>${escapeHtml(dict.nav.footerBoundary)}</p>
          </footer>
        </div>
      </div>
    </div>
  `;
}
