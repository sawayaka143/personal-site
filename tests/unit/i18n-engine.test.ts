import { describe, expect, it } from 'vitest';
import { buildLocalizedHref, isLocaleCode, resolveInitialLocale } from '../../src/i18n/engine';

describe('Locale resolution and URL helpers (UT-03)', () => {
  it('UT-03: prioritizes valid ?lang= query over localStorage and falls back safely to en', () => {
    expect(resolveInitialLocale('?lang=kk', 'ru')).toBe('kk');
    expect(resolveInitialLocale('?lang=invalid', 'ru')).toBe('ru');
    expect(resolveInitialLocale('', 'kk')).toBe('kk');
    expect(resolveInitialLocale('?lang=fr', 'de')).toBe('en');
    expect(isLocaleCode('ru')).toBe(true);
    expect(isLocaleCode('jp')).toBe(false);
  });

  it('UT-03b: preserves active language query across multi-page links and hashes', () => {
    expect(buildLocalizedHref('./story.html', 'kk')).toBe('./story.html?lang=kk');
    expect(buildLocalizedHref('./work.html?lang=en#subjects', 'ru')).toBe(
      './work.html?lang=ru#subjects'
    );
  });
});
