import { pixelLavenderBackdropSvg } from '../art/pixelSprites';
import { buildLocalizedHref, SUPPORTED_LOCALES } from '../i18n/engine';
import type { LocaleCode, LocaleDictionary, PageId } from '../types';
import { escapeHtml } from '../utils/html';

export interface ShellRenderOptions {
  dict: LocaleDictionary;
  pageId: PageId;
  pageContentHtml: string;
}

type NavPage = Exclude<PageId, 'not-found'>;

const NAV_ROUTES: readonly {
  page: NavPage;
  href: string;
  mobileKey: 'mobileHome' | 'mobileStory' | 'mobileWork' | 'mobileInterests' | 'mobileContact';
}[] = [
  { page: 'home', href: './index.html', mobileKey: 'mobileHome' },
  { page: 'story', href: './story.html', mobileKey: 'mobileStory' },
  { page: 'work', href: './work.html', mobileKey: 'mobileWork' },
  { page: 'interests', href: './interests.html', mobileKey: 'mobileInterests' },
  { page: 'contact', href: './contact.html', mobileKey: 'mobileContact' }
];

const NAV_ICONS: Record<NavPage, string> = {
  home: `<svg class="spine-nav__icon" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M7 2h2v2H7zM5 4h2v2H5zm4 0h2v2H9zM3 6h2v2H3zm8 0h2v2h-2zM3 8h10v6H9v-4H7v4H3z"/></svg>`,
  story: `<svg class="spine-nav__icon" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 3h5v10H2zm7 0h5v10H9zM3 5v6h3V5zm7 0v6h3V5z"/></svg>`,
  work: `<svg class="spine-nav__icon" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M5 2h6v2H5zM2 4h12v9H2zm2 2v5h8V6zm2 1h4v2H6z"/></svg>`,
  interests: `<svg class="spine-nav__icon" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M7 2h2v3H7zM2 6h12v2H2zm2 2h8v2H4zm-1 2h4v4H3zm6 0h4v4H9z"/></svg>`,
  contact: `<svg class="spine-nav__icon" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 4h12v8H2zm2 2v1h2V6zm6 0v1h2V6zM6 7v2h4V7zM4 8v2h8V8z"/></svg>`
};

const LANG_LABELS: Record<LocaleCode, string> = {
  en: 'EN',
  ru: 'RU',
  kk: 'ҚАЗ'
};

/** Full native language names, read by screen readers in their own language (WCAG 3.1.2). */
const LANG_NATIVE_NAMES: Record<LocaleCode, string> = {
  en: 'English',
  ru: 'Русский',
  kk: 'Қазақша'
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

export function renderPageShell({
  dict,
  pageId,
  pageContentHtml
}: ShellRenderOptions): string {
  const backdropSvg = pixelLavenderBackdropSvg();

  const langOptions = SUPPORTED_LOCALES.map((code) => {
    const isActive = dict.code === code;
    return `<button
      type="button"
      class="lang-dropdown__option ${isActive ? 'is-active' : ''}"
      lang="${code}"
      ${isActive ? 'aria-current="true"' : ''}
      data-lang="${code}"
    >${LANG_LABELS[code]}<span class="sr-only"> ${escapeHtml(LANG_NATIVE_NAMES[code])}</span></button>`;
  }).join('');

  const navLinks = NAV_ROUTES.map((route) => {
    const isCurrent = pageId === route.page;
    const label = dict.nav[route.page];
    const mobileLabel = dict.nav[route.mobileKey];
    const href = buildLocalizedHref(route.href, dict.code);
    return `<a
      href="${escapeHtml(href)}"
      class="spine-nav__link ${isCurrent ? 'is-current' : ''}"
      data-nav-page="${route.page}"
      ${isCurrent ? 'aria-current="page"' : ''}
    >${NAV_ICONS[route.page]}<span class="spine-nav__label spine-nav__label--desktop">${escapeHtml(label)}</span><span class="spine-nav__label spine-nav__label--mobile">${escapeHtml(mobileLabel)}</span></a>`;
  }).join('');

  return `
    <div class="site-shell">
      <a class="skip-link" href="#main-content">${escapeHtml(dict.meta.skipToContent)}</a>

      <div class="site-backdrop" aria-hidden="true">
        ${backdropSvg}
      </div>

      <div class="lang-dropdown" data-lang-dropdown>
        <button
          type="button"
          class="lang-dropdown__trigger"
          data-lang-trigger
          aria-controls="lang-menu"
          aria-expanded="false"
          aria-label="${escapeHtml(`${dict.nav.langGroupLabel}: ${LANG_LABELS[dict.code]}`)}"
        >
          <span>${LANG_LABELS[dict.code]}</span>
          <span class="lang-dropdown__caret" aria-hidden="true">▾</span>
        </button>
        <div
          class="lang-dropdown__menu"
          id="lang-menu"
          data-lang-menu
          role="group"
          aria-label="${escapeHtml(dict.nav.langGroupLabel)}"
          hidden
        >
          ${langOptions}
        </div>
      </div>

      <div class="site-layout">
        <header class="cartridge-spine">
          <nav class="spine-nav" aria-label="${escapeHtml(dict.nav.ariaLabel)}">
            ${navLinks}
          </nav>
        </header>

        <div class="site-column">
          <main id="main-content" class="site-main" tabindex="-1">
            ${pageContentHtml}
          </main>
          <p class="sr-only" role="status" aria-live="polite" data-live-status></p>
        </div>
      </div>
    </div>
  `;
}
