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
import {
  bindHomeEvents,
  createInitialHomeState,
  type HomeState,
  renderHomePage
} from './pages/home';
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
  const raw = document.body.dataset.page;
  switch (raw) {
    case 'home':
    case 'story':
    case 'work':
    case 'interests':
    case 'contact':
    case 'not-found':
      return raw;
    default:
      return 'home';
  }
}

const appRoot = document.querySelector<HTMLElement>('#app');

if (appRoot) {
  let pageId: PageId = detectPageId();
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

  const bindCurrentPageEvents = (container: HTMLElement, dict: LocaleDictionary): void => {
    if (pageId === 'home') {
      bindHomeEvents(container, dict, homeState, (selector) =>
        renderRouteContent({ preserveScroll: true, restoreSelector: selector })
      );
    } else if (pageId === 'work') {
      bindWorkEvents(container, workState, (selector) =>
        renderRouteContent({ preserveScroll: true, restoreSelector: selector })
      );
    } else if (pageId === 'contact') {
      bindContactEvents(container, dict, contactDraft);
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

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const dict = getDictionary(activeLocale);

    document.body.dataset.page = pageId;
    applyDocumentMetadata(dict, pageId);
    updateShellNavState(appRoot, pageId);

    mainEl.innerHTML = renderCurrentPageHtml(dict);
    if (options?.animate) {
      mainEl.classList.remove('is-entering');
      void mainEl.offsetWidth;
      mainEl.classList.add('is-entering');
    }

    bindCurrentPageEvents(mainEl, dict);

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
    } else if (!options?.preserveScroll) {
      mainEl.focus({ preventScroll: true });
    }
  };

  const renderApp = (restoreSelector?: string): void => {
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const dict = getDictionary(activeLocale);

    document.body.dataset.page = pageId;
    applyDocumentMetadata(dict, pageId);

    appRoot.innerHTML = renderPageShell({
      dict,
      pageId,
      pageContentHtml: renderCurrentPageHtml(dict)
    });

    appRoot.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.lang as LocaleCode | undefined;
        if (!nextLang || nextLang === activeLocale) return;
        activeLocale = nextLang;
        persistLocale(nextLang);
        syncLocaleUrl(nextLang);
        renderApp(`[data-lang="${nextLang}"]`);
      });
    });

    const mainEl = appRoot.querySelector<HTMLElement>('#main-content');
    if (mainEl) {
      bindCurrentPageEvents(mainEl, dict);
    }

    window.scrollTo(scrollX, scrollY);

    if (restoreSelector) {
      appRoot.querySelector<HTMLElement>(restoreSelector)?.focus({ preventScroll: true });
    }
  };

  appRoot.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest<HTMLAnchorElement>('a[href]');
    if (!anchor) return;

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

    pageId = nav.pageId;
    if (nextLocale !== activeLocale) {
      activeLocale = nextLocale;
      persistLocale(activeLocale);
      renderApp();
      window.scrollTo(0, 0);
    } else {
      renderRouteContent({ hash: nav.url.hash, animate: true });
    }
  });

  window.addEventListener('popstate', () => {
    const nextPageId = detectPageId();
    const nextLocale = readStoredLocale();
    pageId = nextPageId;

    if (nextLocale !== activeLocale) {
      activeLocale = nextLocale;
      renderApp();
      window.scrollTo(0, 0);
    } else {
      renderRouteContent({ hash: window.location.hash, animate: true });
    }
  });

  renderApp();
}
