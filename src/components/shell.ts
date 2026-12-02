import { pixelLavenderBackdropSvg } from '../art/pixelSprites';
import { buildLocalizedHref, SUPPORTED_LOCALES } from '../i18n/engine';
import type { LocaleCode, LocaleDictionary, PageId } from '../types';
import { escapeHtml } from '../utils/html';

export interface ShellRenderOptions {
  dict: LocaleDictionary;
  pageId: PageId;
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

export function updateShellNavState(root: HTMLElement, pageId: PageId): void {
  root.querySelectorAll<HTMLAnchorElement>('.spine-nav__link[data-nav-page]').forEach((link) => {
    const isCurrent = link.dataset.navPage === pageId;
    link.classList.toggle('is-current', isCurrent);
    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

export function renderPageShell({ dict, pageId, pageContentHtml }: ShellRenderOptions): string {
  const backdropSvg = pixelLavenderBackdropSvg();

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
      data-nav-page="${route.page}"
      ${isCurrent ? 'aria-current="page"' : ''}
    >${escapeHtml(label)}</a>`;
  }).join('');

  return `
    <div class="site-shell">
      <a class="skip-link" href="#main-content">${escapeHtml(dict.meta.skipToContent)}</a>

      <div class="site-backdrop" aria-hidden="true">
        ${backdropSvg}
      </div>

      <div class="site-layout">
        <header class="cartridge-spine">
          <div class="cartridge-spine__top">
            <div class="cartridge-spine__header">
              <div class="cartridge-spine__brand">
                <p class="spine-author">${escapeHtml(dict.meta.author)}</p>
              </div>
              <p class="spine-meta">${escapeHtml(dict.meta.role)} · ${escapeHtml(dict.meta.location)}</p>
            </div>

            <div class="lang-switcher" role="group" aria-label="${escapeHtml(dict.nav.langGroupLabel)}">
              ${langButtons}
            </div>
          </div>

          <nav class="spine-nav" aria-label="${escapeHtml(dict.nav.ariaLabel)}">
            ${navLinks}
          </nav>
        </header>

        <div class="site-column">
          <main id="main-content" class="site-main" tabindex="-1">
            ${pageContentHtml}
          </main>
        </div>
      </div>
    </div>
  `;
}
