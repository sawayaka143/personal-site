import './styles/main.scss';
import { renderPageShell, updateShellNavState } from './components/shell';
import type { ContactInput } from './contact/validator';
import {
  applyDocumentMetadata,
  getDictionary,
  isLocaleCode,
  persistLocale,
  readStoredLocale,
  syncLocaleUrl
} from './i18n/engine';
import { bindContactEvents, renderContactPage } from './pages/contact';
import { bindHomeEvents, renderHomePage } from './pages/home';
import { createInitialHomeState, type HomeState } from './pages/homeState';
import { renderInterestsPage } from './pages/interests';
import { renderNotFoundPage } from './pages/notFound';
import { renderStoryPage } from './pages/story';
import { bindWorkEvents, renderWorkPage, type WorkState } from './pages/work';
import { resolvePageIdFromPath, shouldInterceptLinkClick } from './router';
import type { LocaleCode, LocaleDictionary, PageId } from './types';

function detectPageId(): PageId {
  const fromPath = resolvePageIdFromPath(window.location.pathname);
  if (fromPath) {
    return fromPath;
  }
  return 'not-found';
}

const appRoot = document.querySelector<HTMLElement>('#app');

if (appRoot) {
  // Apache serves 404.html for every missing URL. A missing nested URL can end in a known
  // file name (/old/story.html), so the static 404 entry decides the first render.
  let pageId: PageId = document.body.dataset.page === 'not-found' ? 'not-found' : detectPageId();
  let activeLocale: LocaleCode = readStoredLocale();

  const homeState: HomeState = createInitialHomeState();
  const workState: WorkState = { filter: 'all' };
  const contactDraft: ContactInput = { name: '', email: '', message: '' };

  const renderCurrentPageHtml = (dict: LocaleDictionary): string => {
    switch (pageId) {
      case 'home':
        return renderHomePage(dict, homeState);
      case 'story':
        return renderStoryPage(dict);
      case 'work':
        return renderWorkPage(dict, workState);
      case 'interests':
        return renderInterestsPage(dict);
      case 'contact':
        return renderContactPage(dict, contactDraft);
      default:
        return renderNotFoundPage(dict);
    }
  };

  /** Writes to the persistent shell live region so re-rendered content is announced. */
  const announce = (text: string): void => {
    const region = appRoot.querySelector<HTMLElement>('[data-live-status]');
    if (!region || !text) return;
    region.textContent = '';
    window.setTimeout(() => {
      region.textContent = text;
    }, 50);
  };

  const bindCurrentPageEvents = (container: HTMLElement, dict: LocaleDictionary): void => {
    if (pageId === 'home') {
      bindHomeEvents(container, dict, homeState, (selector) => {
        renderRouteContent({ preserveScroll: true, restoreSelector: selector });
        const source =
          selector === '[data-cat-stage]'
            ? appRoot.querySelector('[data-cat-status]')
            : appRoot.querySelector('[data-home-note-text] .sr-only, [data-home-note-text]');
        announce(source?.textContent?.trim() ?? '');
      });
    } else if (pageId === 'work') {
      bindWorkEvents(container, workState, (selector) =>
        renderRouteContent({ preserveScroll: true, restoreSelector: selector })
      );
    } else if (pageId === 'contact') {
      bindContactEvents(container, dict, contactDraft);
    }
  };

  const prepareRenderContext = (): {
    dict: LocaleDictionary;
    scrollX: number;
    scrollY: number;
  } => {
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const dict = getDictionary(activeLocale);

    document.body.dataset.page = pageId;
    applyDocumentMetadata(dict, pageId);

    return { dict, scrollX, scrollY };
  };

  const restoreScrollAndFocus = (
    mainEl: HTMLElement | null,
    scrollX: number,
    scrollY: number,
    options?: {
      preserveScroll?: boolean;
      restoreSelector?: string;
      hash?: string;
      focusMainFallback?: boolean;
    }
  ): void => {
    if (options?.preserveScroll) {
      window.scrollTo(scrollX, scrollY);
    } else if (options?.hash) {
      const target = document.getElementById(options.hash.slice(1));
      if (target) {
        target.scrollIntoView();
      } else {
        window.scrollTo(0, 0);
      }
    } else {
      window.scrollTo(0, 0);
    }

    if (options?.restoreSelector) {
      appRoot.querySelector<HTMLElement>(options.restoreSelector)?.focus({ preventScroll: true });
    } else if (options?.focusMainFallback && !options?.preserveScroll) {
      mainEl?.focus({ preventScroll: true });
    }
  };

  const renderRouteContent = (options?: {
    preserveScroll?: boolean;
    restoreSelector?: string;
    hash?: string;
    animate?: boolean;
  }): void => {
    const mainEl = appRoot.querySelector<HTMLElement>('#main-content');
    if (!mainEl) {
      renderApp(options?.restoreSelector);
      return;
    }

    const { dict, scrollX, scrollY } = prepareRenderContext();
    updateShellNavState(appRoot, pageId);

    mainEl.innerHTML = renderCurrentPageHtml(dict);
    if (options?.animate) {
      mainEl.classList.remove('is-entering');
      void mainEl.offsetWidth;
      mainEl.classList.add('is-entering');
    }

    bindCurrentPageEvents(mainEl, dict);
    restoreScrollAndFocus(mainEl, scrollX, scrollY, {
      ...options,
      focusMainFallback: true
    });
  };

  const setLangMenuOpen = (open: boolean): void => {
    const trigger = appRoot.querySelector<HTMLButtonElement>('[data-lang-trigger]');
    const menu = appRoot.querySelector<HTMLElement>('[data-lang-menu]');
    if (!trigger || !menu) return;
    menu.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
  };

  const renderApp = (restoreSelector?: string): void => {
    const { dict, scrollX, scrollY } = prepareRenderContext();

    appRoot.innerHTML = renderPageShell({
      dict,
      pageId,
      pageContentHtml: renderCurrentPageHtml(dict)
    });

    const langTrigger = appRoot.querySelector<HTMLButtonElement>('[data-lang-trigger]');
    const langMenu = appRoot.querySelector<HTMLElement>('[data-lang-menu]');
    langTrigger?.addEventListener('click', (event) => {
      event.stopPropagation();
      const nextOpen = Boolean(langMenu?.hidden);
      setLangMenuOpen(nextOpen);
    });

    const langDropdown = appRoot.querySelector<HTMLElement>('[data-lang-dropdown]');
    langDropdown?.addEventListener('focusout', (event) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node) || !langDropdown.contains(next)) {
        setLangMenuOpen(false);
      }
    });

    appRoot.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.lang as LocaleCode | undefined;
        setLangMenuOpen(false);
        if (!nextLang || nextLang === activeLocale) {
          langTrigger?.focus();
          return;
        }
        activeLocale = nextLang;
        persistLocale(nextLang);
        syncLocaleUrl(nextLang);
        renderApp('[data-lang-trigger]');
      });
    });

    const mainEl = appRoot.querySelector<HTMLElement>('#main-content');
    if (mainEl) {
      bindCurrentPageEvents(mainEl, dict);
    }

    restoreScrollAndFocus(mainEl, scrollX, scrollY, {
      preserveScroll: true,
      restoreSelector
    });
  };

  const applyNavigation = (nextPageId: PageId, nextLocale: LocaleCode, hash: string): void => {
    pageId = nextPageId;
    if (nextLocale !== activeLocale) {
      activeLocale = nextLocale;
      persistLocale(activeLocale);
      syncLocaleUrl(activeLocale);
      renderApp();
      window.scrollTo(0, 0);
      appRoot.querySelector<HTMLElement>('#main-content')?.focus({ preventScroll: true });
    } else {
      syncLocaleUrl(activeLocale);
      renderRouteContent({ hash, animate: true });
    }
  };

  appRoot.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest<HTMLAnchorElement>('a[href]');
    if (!anchor) return;

    // In-page fragment links (skip link) move focus without navigating. The 404 page sets
    // <base href="/">, so letting the browser follow "#main-content" would load the home page.
    const rawHref = anchor.getAttribute('href') ?? '';
    if (rawHref.length > 1 && rawHref.startsWith('#')) {
      const fragmentTarget = document.getElementById(rawHref.slice(1));
      if (fragmentTarget) {
        event.preventDefault();
        if (!fragmentTarget.hasAttribute('tabindex')) {
          fragmentTarget.setAttribute('tabindex', '-1');
        }
        fragmentTarget.focus({ preventScroll: true });
        fragmentTarget.scrollIntoView();
        if (rawHref !== '#main-content') {
          window.history.replaceState(
            window.history.state,
            '',
            `${window.location.pathname}${window.location.search}${rawHref}`
          );
        }
      }
      return;
    }

    const nav = shouldInterceptLinkClick(event, anchor, window.location);
    if (!nav) return;

    event.preventDefault();

    const queryLang = nav.url.searchParams.get('lang');
    const nextLocale = isLocaleCode(queryLang) ? queryLang : activeLocale;
    if (!queryLang) {
      nav.url.searchParams.set('lang', nextLocale);
    }

    if (nav.pageId === pageId && nextLocale === activeLocale && !nav.url.hash) {
      window.scrollTo(0, 0);
      return;
    }

    window.history.pushState(
      { pageId: nav.pageId },
      '',
      `${nav.url.pathname}${nav.url.search}${nav.url.hash}`
    );

    applyNavigation(nav.pageId, nextLocale, nav.url.hash);
  });

  window.addEventListener('popstate', () => {
    applyNavigation(detectPageId(), readStoredLocale(), window.location.hash);
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    const dropdown = appRoot.querySelector<HTMLElement>('[data-lang-dropdown]');
    if (dropdown && !dropdown.contains(target)) {
      setLangMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const menu = appRoot.querySelector<HTMLElement>('[data-lang-menu]');
    if (menu && !menu.hidden) {
      setLangMenuOpen(false);
      appRoot.querySelector<HTMLButtonElement>('[data-lang-trigger]')?.focus();
    }
  });

  renderApp();
}
