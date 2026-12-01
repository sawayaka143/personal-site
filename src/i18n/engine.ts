import enJson from '../locales/en.json';
import kkJson from '../locales/kk.json';
import ruJson from '../locales/ru.json';
import type { BiomeMode, LocaleCode, LocaleDictionary, PageId } from '../types';

export const LANG_STORAGE_KEY = 'aldiyar_lang';
export const BIOME_STORAGE_KEY = 'aldiyar_biome';

export const LOCALES: Record<LocaleCode, LocaleDictionary> = {
  en: enJson as LocaleDictionary,
  ru: ruJson as LocaleDictionary,
  kk: kkJson as LocaleDictionary
};

export const SUPPORTED_LOCALES: readonly LocaleCode[] = ['en', 'ru', 'kk'];

export function isLocaleCode(value: unknown): value is LocaleCode {
  return value === 'en' || value === 'ru' || value === 'kk';
}

export function isBiomeMode(value: unknown): value is BiomeMode {
  return value === 'lavender' || value === 'meadow';
}

/** Resolves startup locale with precedence: ?lang= query param > stored preference > 'en'. */
export function resolveInitialLocale(search: string, stored: string | null): LocaleCode {
  const params = new URLSearchParams(search);
  const queryLang = params.get('lang');
  if (isLocaleCode(queryLang)) {
    return queryLang;
  }
  if (isLocaleCode(stored)) {
    return stored;
  }
  return 'en';
}

export function readStoredLocale(): LocaleCode {
  try {
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const stored = typeof window !== 'undefined' ? window.localStorage.getItem(LANG_STORAGE_KEY) : null;
    return resolveInitialLocale(search, stored);
  } catch {
    return resolveInitialLocale(typeof window !== 'undefined' ? window.location.search : '', null);
  }
}

export function persistLocale(lang: LocaleCode): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    }
  } catch {
    // Ignore storage restriction errors in hardened browser contexts.
  }
}

export function syncLocaleUrl(lang: LocaleCode): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.set('lang', lang);
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
}

export function buildLocalizedHref(path: string, lang: LocaleCode): string {
  const [beforeHash, hash] = path.split('#');
  const base = (beforeHash ?? path).split('?')[0] ?? path;
  const query = `?lang=${encodeURIComponent(lang)}`;
  return hash ? `${base}${query}#${hash}` : `${base}${query}`;
}

export function getDictionary(lang: LocaleCode): LocaleDictionary {
  return LOCALES[lang];
}

export function applyDocumentMetadata(dict: LocaleDictionary, pageId: PageId): void {
  if (typeof document === 'undefined') return;
  const pageMeta = dict.meta.pages[pageId] ?? dict.meta.pages.home;
  document.documentElement.lang = dict.code;
  document.title = pageMeta.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', pageMeta.description);
  }
}

export function readStoredBiome(): BiomeMode {
  try {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(BIOME_STORAGE_KEY);
      if (isBiomeMode(saved)) return saved;
    }
  } catch {
    // Fallback to default Lavender Meadow biome.
  }
  return 'lavender';
}

export function persistBiome(biome: BiomeMode): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(BIOME_STORAGE_KEY, biome);
    }
  } catch {
    // Ignore storage errors cleanly.
  }
}
