import './styles/main.scss';
import { renderPageShell } from './components/shell';
import {
  applyDocumentMetadata,
  getDictionary,
  persistBiome,
  persistLocale,
  readStoredBiome,
  readStoredLocale,
  syncLocaleUrl
} from './i18n/engine';
import { bindContactEvents, renderContactPage } from './pages/contact';
import { bindHomeEvents, type HomeState, renderHomePage } from './pages/home';
import { bindInterestsEvents, type InterestsState, renderInterestsPage } from './pages/interests';
import { renderNotFoundPage } from './pages/notFound';
import { renderStoryPage } from './pages/story';
import { bindWorkEvents, renderWorkPage, type WorkState } from './pages/work';
import type { BiomeMode, LocaleCode, PageId } from './types';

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
  let activeBiome: BiomeMode = readStoredBiome();

  const homeState: HomeState = { quoteIndex: 0 };
  const workState: WorkState = { filter: 'all' };
  const interestsState: InterestsState = { activeShelf: 'guitar' };

  const renderApp = (restoreSelector?: string): void => {
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const dict = getDictionary(activeLocale);

    applyDocumentMetadata(dict, pageId);

    let pageHtml = '';
    if (pageId === 'home') {
      pageHtml = renderHomePage(dict, activeBiome, homeState);
    } else if (pageId === 'story') {
      pageHtml = renderStoryPage(dict);
    } else if (pageId === 'work') {
      pageHtml = renderWorkPage(dict, workState);
    } else if (pageId === 'interests') {
      pageHtml = renderInterestsPage(dict, interestsState);
    } else if (pageId === 'contact') {
      pageHtml = renderContactPage(dict);
    } else {
      pageHtml = renderNotFoundPage(dict);
    }

    appRoot.innerHTML = renderPageShell({
      dict,
      pageId,
      biome: activeBiome,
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

    appRoot.querySelector<HTMLButtonElement>('[data-biome-toggle]')?.addEventListener('click', () => {
      activeBiome = activeBiome === 'lavender' ? 'meadow' : 'lavender';
      persistBiome(activeBiome);
      renderApp('[data-biome-toggle]');
    });

    if (pageId === 'home') {
      bindHomeEvents(appRoot, dict, homeState, () => renderApp('[data-next-quote]'));
    } else if (pageId === 'work') {
      bindWorkEvents(appRoot, workState, () => renderApp());
    } else if (pageId === 'interests') {
      bindInterestsEvents(appRoot, interestsState, () => renderApp());
    } else if (pageId === 'contact') {
      bindContactEvents(appRoot, dict);
    }

    window.scrollTo(scrollX, scrollY);

    if (restoreSelector) {
      appRoot.querySelector<HTMLElement>(restoreSelector)?.focus({ preventScroll: true });
    }
  };

  renderApp();
}
