import './styles/main.scss';
import { renderPageShell } from './components/shell';
import type { ContactInput } from './contact/validator';
import {
  applyDocumentMetadata,
  getDictionary,
  persistLocale,
  readStoredLocale,
  syncLocaleUrl
} from './i18n/engine';
import { bindContactEvents, renderContactPage } from './pages/contact';
import { bindHomeEvents, type HomeState, renderHomePage } from './pages/home';
import { renderInterestsPage } from './pages/interests';
import { renderNotFoundPage } from './pages/notFound';
import { renderStoryPage } from './pages/story';
import { bindWorkEvents, renderWorkPage, type WorkState } from './pages/work';
import type { LocaleCode, PageId } from './types';

function detectPageId(): PageId {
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
  const pageId = detectPageId();
  let activeLocale: LocaleCode = readStoredLocale();

  const homeState: HomeState = { quoteIndex: 0 };
  const workState: WorkState = { filter: 'all' };
  const contactDraft: ContactInput = { name: '', email: '', message: '' };

  const renderApp = (restoreSelector?: string): void => {
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const dict = getDictionary(activeLocale);

    applyDocumentMetadata(dict, pageId);

    let pageHtml = '';
    if (pageId === 'home') {
      pageHtml = renderHomePage(dict, homeState);
    } else if (pageId === 'story') {
      pageHtml = renderStoryPage(dict);
    } else if (pageId === 'work') {
      pageHtml = renderWorkPage(dict, workState);
    } else if (pageId === 'interests') {
      pageHtml = renderInterestsPage(dict);
    } else if (pageId === 'contact') {
      pageHtml = renderContactPage(dict, contactDraft);
    } else {
      pageHtml = renderNotFoundPage(dict);
    }

    appRoot.innerHTML = renderPageShell({
      dict,
      pageId,
      pageContentHtml: pageHtml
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

    if (pageId === 'home') {
      bindHomeEvents(appRoot, dict, homeState, () => renderApp('[data-next-quote]'));
    } else if (pageId === 'work') {
      bindWorkEvents(appRoot, workState, (selector) => renderApp(selector));
    } else if (pageId === 'contact') {
      bindContactEvents(appRoot, dict, contactDraft);
    }

    window.scrollTo(scrollX, scrollY);

    if (restoreSelector) {
      appRoot.querySelector<HTMLElement>(restoreSelector)?.focus({ preventScroll: true });
    }
  };

  renderApp();
}
